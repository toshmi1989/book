import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { getEnv } from "../config/env";

@Injectable()
export class EncryptionService {
  private getKeyBuffer(): Buffer {
    const raw = getEnv().APP_ENCRYPTION_KEY;
    if (!raw?.trim()) {
      throw new ServiceUnavailableException("APP_ENCRYPTION_KEY is not configured");
    }
    if (/^[0-9a-fA-F]{64}$/.test(raw.trim())) {
      return Buffer.from(raw.trim(), "hex");
    }
    const b = Buffer.from(raw.trim(), "base64");
    if (b.length !== 32) {
      throw new ServiceUnavailableException("APP_ENCRYPTION_KEY must be 64 hex chars or base64 of 32 bytes");
    }
    return b;
  }

  encryptUtf8(plain: string): string {
    const key = this.getKeyBuffer();
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, enc]).toString("base64");
  }

  decryptUtf8(payloadB64: string): string {
    const key = this.getKeyBuffer();
    const buf = Buffer.from(payloadB64, "base64");
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  }
}
