export const roles = ["student", "instructor", "admin"] as const;
export type Role = (typeof roles)[number];

export function isRole(role: unknown): role is Role {
  return roles.some(value => value === role);
}

export function displayName(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || /\p{Cc}/u.test(value)) return "";
  const name = value.trim();
  return Array.from(name).length <= 80 ? name : "";
}

export function emailAddress(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "";
  const email = value.trim();
  return email.length <= 254 && /^[^@\s\p{Cc}]+@[^@\s\p{Cc}]+\.[^@\s\p{Cc}]+$/u.test(email) ? email : "";
}

export const otpLength = 8;

export const validCode = (code: unknown): code is string =>
  typeof code === "string" && code.length === otpLength && /^\d+$/.test(code);

export const validNewPassword = (password: unknown): password is string =>
  typeof password === "string" && Array.from(password).length >= 10 && password.length <= 128;
