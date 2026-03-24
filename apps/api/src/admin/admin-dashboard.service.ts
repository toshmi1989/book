import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { JobStatus, OrderStatus } from "@prisma/client";
import { Queue } from "bullmq";
import { RENDER_QUEUE_NAME } from "@storyhero/contracts";
import { PrismaService } from "../prisma/prisma.service";

function startOfUtcDay(d: Date): Date {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return startOfUtcDay(d);
}

@Injectable()
export class AdminDashboardService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(RENDER_QUEUE_NAME) private readonly renderQueue: Queue,
  ) {}

  async getSummary() {
    const now = new Date();
    const todayStart = startOfUtcDay(now);
    const d7 = daysAgo(7);
    const d30 = daysAgo(30);

    const paidStatuses: OrderStatus[] = [
      OrderStatus.PAID,
      OrderStatus.IN_PRODUCTION,
      OrderStatus.FULFILLED,
    ];

    const [
      ordersToday,
      revenueToday,
      orders7d,
      revenue7d,
      orders30d,
      revenue30d,
      statusGroups,
      renderFailed24h,
      jobLogsRecent,
      queueCounts,
    ] = await Promise.all([
      this.prisma.order.count({
        where: { deletedAt: null, createdAt: { gte: todayStart } },
      }),
      this.prisma.order.aggregate({
        where: {
          deletedAt: null,
          createdAt: { gte: todayStart },
          status: { in: paidStatuses },
        },
        _sum: { totalCents: true },
      }),
      this.prisma.order.count({
        where: { deletedAt: null, createdAt: { gte: d7 } },
      }),
      this.prisma.order.aggregate({
        where: {
          deletedAt: null,
          createdAt: { gte: d7 },
          status: { in: paidStatuses },
        },
        _sum: { totalCents: true },
      }),
      this.prisma.order.count({
        where: { deletedAt: null, createdAt: { gte: d30 } },
      }),
      this.prisma.order.aggregate({
        where: {
          deletedAt: null,
          createdAt: { gte: d30 },
          status: { in: paidStatuses },
        },
        _sum: { totalCents: true },
      }),
      this.prisma.order.groupBy({
        by: ["status"],
        where: { deletedAt: null },
        _count: { _all: true },
      }),
      this.prisma.renderJob.count({
        where: {
          status: JobStatus.FAILED,
          updatedAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
        },
      }),
      this.prisma.jobExecutionLog.findMany({
        where: { status: JobStatus.FAILED },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, queue: true, jobName: true, error: true, createdAt: true },
      }),
      this.renderQueue.getJobCounts(),
    ]);

    const ordersByStatus = Object.fromEntries(
      statusGroups.map((g) => [g.status, g._count._all]),
    ) as Record<string, number>;

    return {
      orders: {
        today: ordersToday,
        last7d: orders7d,
        last30d: orders30d,
      },
      revenue: {
        todayCents: revenueToday._sum.totalCents ?? 0,
        last7dCents: revenue7d._sum.totalCents ?? 0,
        last30dCents: revenue30d._sum.totalCents ?? 0,
      },
      ordersByStatus,
      pipeline: {
        renderFailuresLast24h: renderFailed24h,
        recentFailedJobs: jobLogsRecent,
      },
      queue: {
        name: RENDER_QUEUE_NAME,
        waiting: queueCounts.waiting,
        active: queueCounts.active,
        completed: queueCounts.completed,
        failed: queueCounts.failed,
        delayed: queueCounts.delayed,
        paused: queueCounts.paused,
      },
    };
  }
}
