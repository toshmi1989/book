import { envSchema, type Env } from "./env.schema";

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  cached = envSchema.parse(process.env);
  return cached;
}

export function resetEnvCacheForTests(): void {
  cached = null;
}
