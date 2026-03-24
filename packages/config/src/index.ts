/**
 * Central env schema and validation (Zod) — expand in Phase 3.
 */
export type AppEnv = "development" | "staging" | "production";

export interface PublicEnv {
  NODE_ENV: AppEnv;
  NEXT_PUBLIC_API_URL: string;
}

export function getOptionalEnv(key: string): string | undefined {
  return process.env[key];
}
