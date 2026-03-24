import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { OrderStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CustomersService } from "../customers/customers.service";

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customers: CustomersService,
  ) {}

  async list(userId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const rows = await this.prisma.order.findMany({
      where: { customerProfileId: profile.id, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        bookProject: { select: { id: true } },
        items: { include: { storyTemplate: { select: { title: true, slug: true } } } },
      },
    });
    return rows.map((o) => ({
      id: o.id,
      status: o.status,
      currency: o.currency,
      totalCents: o.totalCents,
      createdAt: o.createdAt,
      bookProjectId: o.bookProject?.id ?? null,
      lineItems: o.items.map((i) => ({
        storyTitle: i.storyTemplate.title,
        storySlug: i.storyTemplate.slug,
        lineTotalCents: i.lineTotalCents,
      })),
    }));
  }

  async getOne(userId: string, orderId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, customerProfileId: profile.id, deletedAt: null },
      include: {
        bookProject: {
          include: {
            storyTemplate: { select: { id: true, slug: true, title: true } },
            childProfile: { select: { id: true, displayName: true } },
          },
        },
        items: { include: { storyTemplate: { select: { title: true, slug: true } } } },
      },
    });
    if (!order) throw new NotFoundException("Order not found");
    return order;
  }

  async createCheckoutSession(userId: string, orderId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, customerProfileId: profile.id, deletedAt: null },
    });
    if (!order) throw new NotFoundException("Order not found");
    if (order.status !== OrderStatus.DRAFT && order.status !== OrderStatus.PENDING_PAYMENT) {
      throw new BadRequestException("Order is not payable in current state");
    }
    return {
      provider: "stripe",
      sessionId: `mock_cs_${order.id}`,
      clientSecret: `mock_secret_${order.id}`,
      publishableKey: "pk_test_mock",
      amountCents: order.totalCents,
      currency: order.currency,
      note: "Replace with Stripe PaymentProvider in Phase 5.",
    };
  }
}
