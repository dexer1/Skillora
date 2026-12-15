import assert from "node:assert/strict";
import test from "node:test";
import { resolveConfig } from "../lib/config.ts";
import { displayName, emailAddress, isRole, validCode, validNewPassword } from "../lib/auth/validation.ts";

const dev = { NODE_ENV: "development" };
const project = { SUPABASE_URL: "https://project.supabase.co/", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example" };

test("only opt into demo without Supabase and never fall back on a misconfigured project", () => {
  assert.equal(resolveConfig(dev).mode, "demo");
  assert.equal(resolveConfig({ ...dev, ...project, SKILLORA_DEMO: "true" }).mode, "supabase");
  assert.equal(resolveConfig({ NODE_ENV: "production" }).mode, "unconfigured");
  assert.equal(resolveConfig({ ...dev, SUPABASE_URL: project.SUPABASE_URL }).mode, "unconfigured");
  assert.equal(resolveConfig({ ...dev, SUPABASE_PUBLISHABLE_KEY: project.SUPABASE_PUBLISHABLE_KEY }).mode, "unconfigured");
  assert.equal(resolveConfig({ ...dev, ...project, SUPABASE_PUBLISHABLE_KEY: "sb_secret_example" }).mode, "unconfigured");
  for (const url of ["http://external.example", "https://user@external.example", "file:///tmp", "not-a-url"]) {
    assert.equal(resolveConfig({ ...dev, ...project, SUPABASE_URL: url }).mode, "unconfigured");
  }
  assert.equal(resolveConfig({ ...dev, ...project, SUPABASE_URL: "http://127.0.0.1:54321" }).mode, "supabase");
});

test("profile values are bounded and role labels are exact", () => {
  assert.equal(displayName("   Софія Л. "), "Софія Л.");
  for (const name of [undefined, "", "  ", "A\nB", "x".repeat(81), 12]) assert.equal(displayName(name), "");
  for (const role of ["student", "instructor", "admin"]) assert.equal(isRole(role), true);
  for (const role of ["Admin", null, "__proto__", ["admin"]]) assert.equal(isRole(role), false);
});

test("reject malformed account and recovery inputs before contacting Supabase", () => {
  assert.equal(emailAddress(" user+test@example.org "), "user+test@example.org");
  for (const email of ["user@", "user@site", "bad space@site.test", "a@b@c.com", null]) assert.equal(emailAddress(email), "");
  for (const code of ["002244", "00004433"]) assert.equal(validCode(code), true);
  for (const code of [123456, "12345", "12345678900", "123a56"]) assert.equal(validCode(code), false);
  assert.equal(validNewPassword("a".repeat(10)), true);
  for (const password of [null, "", "123456789", "a".repeat(129)]) assert.equal(validNewPassword(password), false);
});
