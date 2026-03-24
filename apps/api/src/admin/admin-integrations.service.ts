import { Injectable, NotFoundException } from "@nestjs/common";
import { AuditService } from "../audit/audit.service";
import { EncryptionService } from "../platform/encryption.service";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminIntegrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const rows = await this.prisma.integrationSecret.findMany({
      orderBy: { provider: "asc" },
      include: { lastUpdatedBy: { select: { email: true } } },
    });
    return rows.map((r) => ({
      provider: r.provider,
      configured: true,
      maskedSecret: "••••••••",
      updatedAt: r.updatedAt,
      updatedByEmail: r.lastUpdatedBy?.email ?? null,
    }));
  }

  async upsert(actorUserId: string, provider: string, secret: string) {
    const encryptedPayload = this.encryption.encryptUtf8(secret);
    const row = await this.prisma.integrationSecret.upsert({
      where: { provider },
      create: {
        provider,
        encryptedPayload,
        lastUpdatedByUserId: actorUserId,
      },
      update: {
        encryptedPayload,
        lastUpdatedByUserId: actorUserId,
      },
    });
    await this.audit.log({
      actorUserId,
      action: "integration.upsert",
      resource: "IntegrationSecret",
      resourceId: row.id,
      metadata: { provider },
    });
    return {
      provider: row.provider,
      configured: true,
      maskedSecret: "••••••••",
      updatedAt: row.updatedAt,
    };
  }

  async testConnection(actorUserId: string, provider: string) {
    const row = await this.prisma.integrationSecret.findUnique({ where: { provider } });
    if (!row) throw new NotFoundException("Integration not configured");
    const started = Date.now();
    await this.prisma.integrationConnectionTest.create({
      data: {
        provider,
        secretId: row.id,
        status: "ok",
        message: "Mock connectivity check — replace with provider-specific test.",
        testedById: actorUserId,
      },
    });
    await this.audit.log({
      actorUserId,
      action: "integration.test",
      resource: "IntegrationSecret",
      resourceId: row.id,
      metadata: { provider },
    });
    return {
      provider,
      ok: true,
      latencyMs: Date.now() - started,
    };
  }
}
