"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle, MailCheck, UserRoundPlus } from "lucide-react";
import { submitAuth, type AuthStep } from "@/lib/auth/actions";
import { otpLength } from "@/lib/auth/validation";
import styles from "./auth.module.css";

const steps = {
  login: { title: "Welcome back", button: "Log in", description: "Log in to your Skillora account." },
  signup: { title: "Create your account", button: "Sign up", description: "Use your email to get started with Skillora." },
  "verify-email": { title: "Verify your email", button: "Verify email", description: "Enter the verification code we sent to your email." },
  "forgot-password": { title: "Forgot your password?", button: "Send reset code", description: "Enter your account email to request a one-time code." },
  "reset-password": { title: "Reset your password", button: "Reset password", description: "Enter the code from your email and choose a new password." },
};

export function AuthForm({ initial, enabled, reset }: { initial: AuthStep; enabled: boolean; reset?: "success" | "check-sessions" }) {
  const [state, submit, pending] = useActionState(submitAuth, { step: initial });
  const [visible, setVisible] = useState(false);
  const { step, email, name, notice, error } = state;
  const signUp = step === "signup";
  const login = step === "login";
  const verify = step === "verify-email";
  const recovery = step === "reset-password";
  const Icon = signUp ? UserRoundPlus : verify ? MailCheck : KeyRound;
  const { title, button, description } = steps[step];

  return (
    <section className={styles.card} aria-labelledby="account-heading">
      <div className={styles.symbol}><Icon size={23} /></div>
      <h1 id="account-heading">{title}</h1>
      <p aria-live="polite" className={styles.description}>{notice || description}</p>
      {!enabled && <p className={styles.message}>Accounts are unavailable in this preview. Connect Supabase to enable authentication.</p>}
      {reset && login && !error && <p role="status" className={styles.message}>Password updated. Log in with your new password.
        {reset === "check-sessions" && " We couldn’t confirm sign-out on other devices. Review those sessions."}
      </p>}
      <form action={submit} key={step}>
        <input type="hidden" name="step" value={step} />
        <fieldset disabled={pending || !enabled} className={styles.fields}>
          {signUp && (
            <label>Display name
              <input name="name" autoComplete="nickname" defaultValue={name} maxLength={80} required placeholder="Your name" />
            </label>
          )}
          <label>Email address
            <input type="email" name="email" autoComplete="email" defaultValue={email} maxLength={254} required placeholder="you@example.com" />
          </label>
          {(verify || recovery) && (
            <label>One-time code
              <input name="code" autoComplete="one-time-code" inputMode="numeric" minLength={otpLength} maxLength={otpLength}
                pattern={`[0-9]{${otpLength}}`} required placeholder={`${otpLength}-digit code`} />
            </label>
          )}
          {(signUp || login || recovery) && (
            <div className={styles.field}>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="password">{recovery ? "New password" : "Password"}</label>
                {login && <Link href="/forgot-password">Forgot password?</Link>}
              </div>
              <div className={styles.password}>
                <input type={visible ? "text" : "password"} id="password" name="password" required
                  autoComplete={login ? "current-password" : "new-password"} minLength={login ? 1 : 10}
                  maxLength={128} placeholder={login ? "Your password" : "At least 10 characters"} />
                <button type="button" className="icon-btn" onClick={() => setVisible(!visible)}
                  aria-label={visible ? "Hide password" : "Show password"}>
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <button className="btn btn-primary" type="submit">
            {button}{pending ? <LoaderCircle size={18} className="animate-spin" /> : <ArrowRight size={17} />}
          </button>
          {verify && <button type="submit" name="resend" value="yes" formNoValidate className={styles.resend}>Resend verification code</button>}
        </fieldset>
      </form>
      <div className={styles.links}>
        {login && <p>New to Skillora? <Link href="/signup">Sign up</Link></p>}
        {signUp && <Link href="/verify-email">I already have a verification code</Link>}
        {recovery && <Link href="/forgot-password">Request another code</Link>}
        {step === "forgot-password" && <Link href="/reset-password">I already have a reset code</Link>}
        {!login && <Link href="/login">Back to login</Link>}
      </div>
    </section>
  );
}
