export function demoEnabled(environment: string, flag?: string) {
  return flag === "true" || (environment === "development" && flag === undefined);
}
