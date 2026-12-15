import { demoEnabled } from "./demo/config.ts";

type Settings = Pick<NodeJS.ProcessEnv, "NODE_ENV"> & {
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  SKILLORA_DEMO?: string;
};

export function resolveConfig(env: Settings) {
  const endpoint = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!endpoint && !key && demoEnabled(env.NODE_ENV, env.SKILLORA_DEMO)) {
    return { mode: "demo" } as const;
  }
  if (endpoint && key && /^sb_publishable_[A-Za-z0-9_-]+$/.test(key) && URL.canParse(endpoint)) {
    const url = new URL(endpoint);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol === "https:" || (local && url.protocol === "http:")) &&
        !url.username && !url.password && !url.search && !url.hash && url.pathname === "/") {
      return { mode: "supabase", url: url.origin, key } as const;
    }
  }
  return { mode: "unconfigured" } as const;
}

export const getMode = () => resolveConfig(process.env).mode;

export function supabaseConfig() {
  const config = resolveConfig(process.env);
  if (config.mode !== "supabase") throw new Error("Supabase is unavailable.");
  return config;
}
