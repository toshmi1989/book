import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { PaginationQueryDto } from "./dto/pagination-query.dto";

@Injectable()
export class AdminBookProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: PaginationQueryDto) {
    const skip = query.skip ?? 0;
    const take = query.take ?? 20;
    const where: Prisma.BookProjectWhereInput = {};
    if (query.search?.trim()) {
      const s = query.search.trim();
      where.OR = [
        { id: { equals: s } },
        { order: { customerProfile: { user: { email: { contains: s, mode: "insensitive" } } } } },
        { storyTemplate: { title: { contains: s, mode: "insensitive" } } },
      ];
    }
    const [rows, total] = await Promise.all([
      this.prisma.bookProject.findMany({
        where,
        skip,
        take,
        orderBy: { updatedAt: "desc" },
        include: {
          order: {
            select: {
              id: true,
              status: true,
              totalCents: true,
              currency: true,
              customerProfile: { include: { user: { select: { email: true } } } },
            },
          },
          storyTemplate: { select: { id: true, slug: true, title: true } },
          childProfile: { select: { id: true, displayName: true } },
        },
      }),
      this.prisma.bookProject.count({ where }),
    ]);
    return { items: rows, total, skip, take };
  }

  async getOne(id: string) {
    const bp = await this.prisma.bookProject.findFirst({
      where: { id },
      include: {
        order: {
          include: {
            customerProfile: { include: { user: { select: { email: true } } } },
            payments: true,
          },
        },
        storyTemplate: true,
        childProfile: true,
        characterProfile: { include: { previews: { include: { asset: true } } } },
        renderJobs: { orderBy: { createdAt: "desc" }, take: 50 },
        bookPreviews: { orderBy: { createdAt: "desc" } },
        pdfArtifacts: true,
      },
    });
    if (!bp) throw new NotFoundException("Book project not found");
    return bp;
  }
}
