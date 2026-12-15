"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getMode } from "@/lib/config";
import { getPublicClient } from "@/lib/supabase/public";
import { getSessionClient, isAuthCookie } from "@/lib/supabase/server";
import { requireViewer } from "./session";
import { displayName, emailAddress, otpLength, validCode, validNewPassword } from "./validation";

export type AuthStep = "login" | "signup" | "verify-email" | "forgot-password" | "reset-password";
export type AuthState = {
  step: AuthStep;
  email?: string;
  name?: string;
  error?: string;
  notice?: string;
};

const unavailable = "Accounts are temporarily unavailable. Please try again later.";
const invalidCode = "That code is invalid or has expired. Request a new code and try again.";
const slowDown = "Too many attempts. Please try again later.";

function failure(error: { status?: number }, fallback: string) {
  if (error.status === 429) return slowDown;
  return !error.status || error.status >= 500 ? unavailable : fallback;
}

// Only the submitted fields determine the operation. Never trust previous client state.
export async function submitAuth(_: AuthState, form: FormData): Promise<AuthState> {
  const requested = form.get("step");
  const step = requested === "signup" || requested === "verify-email" ||
    requested === "forgot-password" || requested === "reset-password" ? requested : "login";
  const email = emailAddress(form.get("email"));
  const name = displayName(form.get("name"));
  const password = form.get("password");
  const token = form.get("code");
  const problem = (error: string): AuthState => ({ step, email, name, error });

  if (getMode() !== "supabase") return problem(unavailable);
  if (!email) return problem("Enter a valid email address.");
  if (step === "signup" && !name) return problem("Enter a display name of 1–80 characters.");
  if ((step === "signup" || step === "reset-password") && !validNewPassword(password)) {
    return problem("Choose a password with 10–128 characters.");
  }

  let revocationFailed = false;
  try {
    if (step === "signup") {
      const client = getPublicClient();
      const { data, error } = await client.auth.signUp({
        email, password: String(password), options: { data: { display_name: name } },
      });
      // Signup must require email confirmation, even if the provider settings drift.
      if (data.session) {
        await client.auth.signOut({ scope: "local" });
        return problem(unavailable);
      }
      if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
        return problem(failure(error, "Unable to create your account. Check your email and password."));
      }
      return { step: "verify-email", email, notice: "Check your inbox for a verification code. Already verified? Log in instead." };
    }

    if (step === "forgot-password") {
      const { error } = await getPublicClient().auth.resetPasswordForEmail(email);
      if (error && error.status !== 400 && error.status !== 404) return problem(failure(error, unavailable));
      return { step: "reset-password", email, notice: "If an account exists, a reset code is on its way." };
    }

    if (step === "verify-email" && form.get("resend") === "yes") {
      const { error } = await getPublicClient().auth.resend({ type: "signup", email });
      if (error && error.status !== 400 && error.status !== 404) return problem(failure(error, unavailable));
      return { step, email, notice: "If your email needs verification, a new code is on its way." };
    }

    if (step === "login") {
      if (typeof password !== "string" || !password || password.length > 128) return problem("Enter your password.");
      const client = await getSessionClient(true);
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error?.code === "email_not_confirmed") {
        return { step: "verify-email", email, notice: "Verify your email to finish logging in." };
      }
      if (error) return problem(failure(error, "Email or password is incorrect."));
      if (!data.user.email_confirmed_at) {
        await client.auth.signOut({ scope: "local" });
        return { step: "verify-email", email };
      }
    } else {
      if (!validCode(token)) return problem(`Enter the ${otpLength}-digit code from your email.`);
      // A recovery session lives only in this request. Never give it to the browser.
      const resetting = step === "reset-password";
      const client = resetting ? getPublicClient() : await getSessionClient(true);
      const { error, data } = await client.auth.verifyOtp({ email, token, type: resetting ? "recovery" : "email" });
      if (error) return problem(failure(error, invalidCode));
      if (!data.session || !data.user?.email_confirmed_at) {
        if (!resetting) await clearSession();
        if (data.session) await client.auth.signOut({ scope: "local" });
        return problem(invalidCode);
      }
      if (resetting) {
        const { error } = await client.auth.updateUser({ password: String(password) });
        // Verification consumed the code, including when the password is rejected.
        const revoked = await client.auth.signOut({ scope: error ? "local" : "global" })
          .then(result => !result.error, () => false);
        if (error) {
          const reason = error.code === "same_password"
            ? "Your new password must differ from your current one."
            : failure(error, "Your password couldn’t be updated.");
          return { step: "forgot-password", email, error: `${reason} Request a new code to retry.` };
        }
        revocationFailed = !revoked;
      }
    }
  } catch {
    return problem(unavailable);
  }

  if (step === "reset-password") {
    await clearSession();
    redirect(revocationFailed ? "/login?reset=check-sessions" : "/login?reset=success");
  }
  redirect("/account");
}

async function clearSession() {
  const store = await cookies();
  for (const { name } of store.getAll()) if (isAuthCookie(name)) store.delete(name);
}

export async function logout() {
  try {
    if (getMode() === "supabase") await (await getSessionClient(true)).auth.signOut({ scope: "local" });
  } catch {
    // A provider outage must not leave the user signed in on this device.
  }
  await clearSession();
  redirect("/");
}

type ProfileState = { error?: string; saved?: string };

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const viewer = await requireViewer();
  const name = displayName(form.get("name"));
  if (!name) return { error: "Enter a display name of 1–80 characters." };
  const client = await getSessionClient(true);
  const { error, data } = await client.from("profiles").update({ display_name: name })
    .eq("id", viewer.id).select("display_name").single();
  if (error || !data) return { error: "Couldn’t save your profile. Try again." };
  revalidatePath("/", "layout");
  return { saved: name };
}
