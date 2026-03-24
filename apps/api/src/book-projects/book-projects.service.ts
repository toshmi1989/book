import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { JobStatus, OrderStatus, PipelineStage, StoryLifecycleStatus } from "@prisma/client";
import { randomUUID } from "crypto";
import { RenderQueueService } from "../queue/render-queue.service";
import { PrismaService } from "../prisma/prisma.service";
import { CustomersService } from "../customers/customers.service";
import type { CreateBookProjectDto } from "./dto/create-book-project.dto";

@Injectable()
export class BookProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customers: CustomersService,
    private readonly renderQueue: RenderQueueService,
  ) {}

  async create(userId: string, dto: CreateBookProjectDto) {
    const profile = await this.customers.requireCustomerProfile(userId);
    await this.customers.requireChildOwnedByCustomer(profile.id, dto.childProfileId);
    const story = await this.prisma.storyTemplate.findFirst({
      where: {
        id: dto.storyTemplateId,
        status: StoryLifecycleStatus.PUBLISHED,
        deletedAt: null,
        publishedVersionId: { not: null },
      },
    });
    if (!story) {
      throw new BadRequestException("Story is not available for purchase");
    }
    const order = await this.prisma.order.create({
      data: {
        customerProfileId: profile.id,
        status: OrderStatus.DRAFT,
        currency: story.currency,
        subtotalCents: story.basePriceCents,
        taxCents: 0,
        shippingCents: 0,
        totalCents: story.basePriceCents,
        items: {
          create: {
            storyTemplateId: story.id,
            quantity: 1,
            unitPriceCents: story.basePriceCents,
            lineTotalCents: story.basePriceCents,
          },
        },
        bookProject: {
          create: {
            storyTemplateId: story.id,
            childProfileId: dto.childProfileId,
            characterProfile: { create: {} },
          },
        },
      },
      include: { bookProject: true },
    });
    const bp = order.bookProject;
    if (!bp) {
      throw new Error("Invariant: book project missing after create");
    }
    return {
      orderId: order.id,
      bookProjectId: bp.id,
      status: order.status,
    };
  }

  async getOne(userId: string, id: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const bp = await this.prisma.bookProject.findFirst({
      where: { id, order: { customerProfileId: profile.id, deletedAt: null } },
      include: {
        storyTemplate: { select: { id: true, slug: true, title: true } },
        childProfile: { select: { id: true, displayName: true } },
        characterProfile: {
          include: {
            previews: {
              include: { asset: { select: { id: true, mimeType: true } } },
            },
          },
        },
        order: { select: { id: true, status: true, totalCents: true, currency: true } },
      },
    });
    if (!bp) throw new NotFoundException("Book project not found");
    return bp;
  }

  async generatePreview(userId: string, bookProjectId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const bp = await this.prisma.bookProject.findFirst({
      where: { id: bookProjectId, order: { customerProfileId: profile.id } },
    });
    if (!bp) throw new NotFoundException("Book project not found");
    const job = await this.prisma.renderJob.create({
      data: {
        bookProjectId: bp.id,
        stage: PipelineStage.BOOK_PREVIEW_GENERATION,
        status: JobStatus.PENDING,
        idempotencyKey: `book-preview-${bp.id}-${randomUUID()}`,
      },
    });
    await this.renderQueue.enqueueRenderJob(job.id);
    return {
      renderJobId: job.id,
      stage: job.stage,
      status: job.status,
      note: "Queued for worker (BullMQ).",
    };
  }
}
