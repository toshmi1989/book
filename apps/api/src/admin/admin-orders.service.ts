import { Injectable, NotFoundException } from "@nestjs/common";
import { JobStatus, OrderStatus, PipelineStage, Prisma } from "@prisma/client";
import { randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { RenderQueueService } from "../queue/render-queue.service";
import type { PaginationQueryDto } from "./dto/pagination-query.dto";

@Injectable()
export class AdminOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly renderQueue: RenderQueueService,
  ) {}

  async list(query: PaginationQueryDto & { status?: OrderStatus }) {
    const skip = query.skip ?? 0;
    const take = query.take ?? 20;
    const where: Prisma.OrderWhereInput = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.search?.trim()) {
      const s = query.search.trim();
      where.OR = [
        { customerProfile: { user: { email: { contains: s, mode: "insensitive" } } } },
        { bookProject: { childProfile: { displayName: { contains: s, mode: "insensitive" } } } },
      ];
    }
    const [rows, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          customerProfile: { include: { user: { select: { email: true } } } },
          bookProject: { include: { childProfile: { select: { displayName: true } } } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);
    return {
      items: rows.map((o) => ({
        id: o.id,
        status: o.status,
        currency: o.currency,
        totalCents: o.totalCents,
        createdAt: o.createdAt,
        customerEmail: o.customerProfile.user.email,
        childName: o.bookProject?.childProfile.displayName ?? null,
        bookProjectId: o.bookProject?.id ?? null,
      })),
      total,
      skip,
      take,
    };
  }

  async getOne(orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, deletedAt: null },
      include: {
        customerProfile: { include: { user: { select: { email: true, id: true } } } },
        items: { include: { storyTemplate: { select: { title: true, slug: true } } } },
        payments: true,
        bookProject: {
          include: {
            storyTemplate: { select: { id: true, slug: true, title: true } },
            childProfile: true,
            renderJobs: { orderBy: { createdAt: "desc" }, take: 20 },
          },
        },
      },
    });
    if (!order) throw new NotFoundException("Order not found");
    return order;
  }

  private async requireBookProject(orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, deletedAt: null },
      include: { bookProject: true },
    });
    if (!order?.bookProject) throw new NotFoundException("Order or book project not found");
    return { order, bookProject: order.bookProject };
  }

  async rerenderPreview(orderId: string) {
    const { bookProject } = await this.requireBookProject(orderId);
    const job = await this.prisma.renderJob.create({
      data: {
        bookProjectId: bookProject.id,
        stage: PipelineStage.BOOK_PREVIEW_GENERATION,
        status: JobStatus.PENDING,
        idempotencyKey: `admin-book-preview-${orderId}-${randomUUID()}`,
      },
    });
    await this.renderQueue.enqueueRenderJob(job.id);
    return { renderJobId: job.id };
  }

  async rerenderFinal(orderId: string) {
    const { bookProject } = await this.requireBookProject(orderId);
    const job = await this.prisma.renderJob.create({
      data: {
        bookProjectId: bookProject.id,
        stage: PipelineStage.FINAL_RENDER,
        status: JobStatus.PENDING,
        idempotencyKey: `admin-final-${orderId}-${randomUUID()}`,
      },
    });
    await this.renderQueue.enqueueRenderJob(job.id);
    return { renderJobId: job.id };
  }

  async resubmitPrint(orderId: string) {
    const { bookProject } = await this.requireBookProject(orderId);
    const job = await this.prisma.renderJob.create({
      data: {
        bookProjectId: bookProject.id,
        stage: PipelineStage.PRINT_SUBMISSION,
        status: JobStatus.PENDING,
        idempotencyKey: `admin-print-${orderId}-${randomUUID()}`,
      },
    });
    await this.renderQueue.enqueueRenderJob(job.id);
    return { renderJobId: job.id, note: "Print provider adapter not wired — job completes in worker mock." };
  }
}
