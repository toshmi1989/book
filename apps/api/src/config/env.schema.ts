import { z } from "zod";

/**
 * Validated process environment. Extend as features are added (JWT, encryption, etc.).
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  ACCESS_TOKEN_TTL_SEC: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_SEC: z.coerce.number().int().positive().default(60 * 60 * 24 * 30),
  /** Base URL shown to clients for presigned uploads (MinIO / S3). */
  PUBLIC_UPLOAD_BASE_URL: z.string().url().default("http://127.0.0.1:9000"),
  S3_BUCKET: z.string().min(1).default("storyhero-dev"),
  REDIS_URL: z.string().url().default("redis://127.0.0.1:6379"),
  /** 64 hex chars (32 bytes) or base64 decoding to 32 bytes — required for integration secrets. */
  APP_ENCRYPTION_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;
