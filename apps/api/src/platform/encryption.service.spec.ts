import { ServiceUnavailableException } from "@nestjs/common";
import { describe, it, expect, beforeEach } from "vitest";
import { resetEnvCacheForTests } from "../config/env";
import { EncryptionService } from "./encryption.service";

const HEX_KEY = "a".repeat(64);
/** 32 zero bytes as base64 */
const B64_KEY = Buffer.alloc(32).toString("base64");

function setMinimalEnv(encryptionKey: string | undefined) {
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL = "postgresql://u:p@127.0.0.1:5432/t";
  process.env.JWT_ACCESS_SECRET = "x".repeat(16);
  process.env.JWT_REFRESH_SECRET = "y".repeat(16);
  if (encryptionKey === undefined) {
    delete process.env.APP_ENCRYPTION_KEY;
  } else {
    process.env.APP_ENCRYPTION_KEY = encryptionKey;
  }
}

describe("EncryptionService", () => {
  beforeEach(() => {
    resetEnvCacheForTests();
  });

  it("round-trips UTF-8 with 64-char hex key", () => {
    setMinimalEnv(HEX_KEY);
    const svc = new EncryptionService();
    const plain = "hello 世界 🔐";
    expect(svc.decryptUtf8(svc.encryptUtf8(plain))).toBe(plain);
  });

  it("accepts base64 key of 32 bytes", () => {
    setMinimalEnv(B64_KEY);
    const svc = new EncryptionService();
    const plain = "base64-key";
    expect(svc.decryptUtf8(svc.encryptUtf8(plain))).toBe(plain);
  });

  it("throws when APP_ENCRYPTION_KEY is missing", () => {
    setMinimalEnv(undefined);
    const svc = new EncryptionService();
    expect(() => svc.encryptUtf8("x")).toThrow(ServiceUnavailableException);
  });
});
