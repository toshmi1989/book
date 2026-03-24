import { Injectable, NotFoundException } from "@nestjs/common";
import { JobStatus, PipelineStage } from "@prisma/client";
import { randomUUID } from "crypto";
import { RenderQueueService } from "../queue/render-queue.service";
import { PrismaService } from "../prisma/prisma.service";
import { CustomersService } from "../customers/customers.service";
import type { GenerateCharacterPreviewDto } from "./dto/generate-character-preview.dto";

@Injectable()
export class CharacterPreviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customers: CustomersService,
    private readonly renderQueue: RenderQueueService,
  ) {}

  async generate(userId: string, dto: GenerateCharacterPreviewDto) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const bp = await this.prisma.bookProject.findFirst({
      where: { id: dto.bookProjectId, order: { customerProfileId: profile.id } },
      include: { characterProfile: true },
    });
    if (!bp?.characterProfile) {
      throw new NotFoundException("Book project not found");
    }
    const asset = await this.prisma.asset.findFirst({
      where: { id: dto.assetId, ownerUserId: userId, deletedAt: null },
    });
    if (!asset) {
      throw new NotFoundException("Asset not found");
    }
    const preview = await this.prisma.characterPreview.create({
      data: {
        characterProfileId: bp.characterProfile.id,
        assetId: asset.id,
        provider: "mock",
        providerRef: randomUUID(),
      },
    });
    const renderJob = await this.prisma.renderJob.create({
      data: {
        bookProjectId: bp.id,
        stage: PipelineStage.HERO_PREVIEW_GENERATION,
        status: JobStatus.PENDING,
        idempotencyKey: `hero-${preview.id}`,
      },
    });
    await this.renderQueue.enqueueRenderJob(renderJob.id);
    return {
      characterPreviewId: preview.id,
      provider: preview.provider,
      renderJobId: renderJob.id,
      note: "Hero pipeline queued — worker runs mock ImageGenerationProvider.",
    };
  }

  async select(userId: string, previewId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const preview = await this.prisma.characterPreview.findFirst({
      where: {
        id: previewId,
        characterProfile: {
          bookProject: { order: { customerProfileId: profile.id } },
        },
      },
      include: { characterProfile: true },
    });
    if (!preview) throw new NotFoundException("Preview not found");
    await this.prisma.$transaction([
      this.prisma.characterPreview.updateMany({
        where: { characterProfileId: preview.characterProfileId },
        data: { isSelected: false },
      }),
      this.prisma.characterPreview.update({
        where: { id: previewId },
        data: { isSelected: true },
      }),
    ]);
    return { ok: true as const, characterPreviewId: previewId };
  }
}
