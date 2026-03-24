import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, StoryLifecycleStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class StoriesService {
  constructor(private readonly prisma: PrismaService) {}

  private publishedWhere(): Prisma.StoryTemplateWhereInput {
    return {
      status: StoryLifecycleStatus.PUBLISHED,
      deletedAt: null,
      publishedVersionId: { not: null },
    };
  }

  async list(params: { skip: number; take: number }) {
    const { skip, take } = params;
    const [items, total] = await Promise.all([
      this.prisma.storyTemplate.findMany({
        where: this.publishedWhere(),
        skip,
        take,
        orderBy: { title: "asc" },
        include: {
          theme: true,
          publishedVersion: {
            select: {
              id: true,
              _count: { select: { pages: true } },
            },
          },
        },
      }),
      this.prisma.storyTemplate.count({ where: this.publishedWhere() }),
    ]);
    return {
      items: items.map((s) => ({
        id: s.id,
        slug: s.slug,
        title: s.title,
        description: s.description,
        ageMin: s.ageMin,
        ageMax: s.ageMax,
        basePriceCents: s.basePriceCents,
        currency: s.currency,
        theme: s.theme ? { slug: s.theme.slug, name: s.theme.name } : null,
        pageCount: s.publishedVersion?._count?.pages ?? 0,
      })),
      total,
      skip,
      take,
    };
  }

  async getBySlug(slug: string) {
    const story = await this.prisma.storyTemplate.findFirst({
      where: { ...this.publishedWhere(), slug },
      include: {
        theme: true,
        publishedVersion: {
          include: {
            pages: { orderBy: { pageIndex: "asc" } },
          },
        },
      },
    });
    if (!story?.publishedVersion) {
      throw new NotFoundException("Story not found");
    }
    const v = story.publishedVersion;
    return {
      id: story.id,
      slug: story.slug,
      title: story.title,
      description: story.description,
      ageMin: story.ageMin,
      ageMax: story.ageMax,
      basePriceCents: story.basePriceCents,
      currency: story.currency,
      theme: story.theme ? { slug: story.theme.slug, name: story.theme.name } : null,
      version: {
        id: v.id,
        version: v.version,
        label: v.label,
        pages: v.pages.map((p) => ({
          id: p.id,
          pageIndex: p.pageIndex,
          textTemplate: p.textTemplate,
          placeholders: p.placeholders,
        })),
      },
    };
  }
}
