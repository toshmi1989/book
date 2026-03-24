import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { UploadSessionStatus } from "@prisma/client";
import { randomBytes } from "crypto";
import { getEnv } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import { CustomersService } from "../customers/customers.service";
import type { CompleteUploadDto } from "./dto/complete-upload.dto";
import type { PresignUploadDto } from "./dto/presign-upload.dto";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customers: CustomersService,
  ) {}

  async presign(userId: string, dto: PresignUploadDto) {
    if (!ALLOWED_MIME.has(dto.mimeType)) {
      throw new BadRequestException("Unsupported mime type");
    }
    await this.customers.requireCustomerProfile(userId);
    const env = getEnv();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    const session = await this.prisma.uploadSession.create({
      data: {
        userId,
        status: UploadSessionStatus.PENDING,
        expiresAt,
      },
    });
    const objectKey = `uploads/${userId}/${session.id}/${randomBytes(8).toString("hex")}`;
    const uploadUrl = `${env.PUBLIC_UPLOAD_BASE_URL.replace(/\/$/, "")}/${env.S3_BUCKET}/${objectKey}`;
    return {
      uploadSessionId: session.id,
      objectKey,
      uploadUrl,
      method: "PUT" as const,
      headers: {
        "Content-Type": dto.mimeType,
        "x-amz-acl": "private",
      },
      expiresAt: expiresAt.toISOString(),
      note: "Mock presign — wire StorageProvider in Phase 5.",
    };
  }

  async complete(userId: string, dto: CompleteUploadDto) {
    if (!ALLOWED_MIME.has(dto.mimeType)) {
      throw new BadRequestException("Unsupported mime type");
    }
    await this.customers.requireCustomerProfile(userId);
    const session = await this.prisma.uploadSession.findFirst({
      where: { id: dto.uploadSessionId, userId },
    });
    if (!session) throw new NotFoundException("Upload session not found");
    if (session.status !== UploadSessionStatus.PENDING) {
      throw new BadRequestException("Upload session is not pending");
    }
    if (session.expiresAt < new Date()) {
      throw new BadRequestException("Upload session expired");
    }
    if (!dto.objectKey.includes(session.id)) {
      throw new BadRequestException("Object key does not match upload session");
    }
    const env = getEnv();
    const asset = await this.prisma.asset.create({
      data: {
        storageKey: dto.objectKey,
        bucket: env.S3_BUCKET,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes,
        checksumSha256: dto.checksumSha256 ?? null,
        ownerUserId: userId,
        uploadSessionId: session.id,
      },
    });
    await this.prisma.uploadSession.update({
      where: { id: session.id },
      data: { status: UploadSessionStatus.COMPLETED },
    });
    return {
      assetId: asset.id,
      mimeType: asset.mimeType,
      sizeBytes: asset.sizeBytes,
    };
  }
}
