import { JobStatus, PipelineStage, PrismaClient } from "@prisma/client";
import { RENDER_QUEUE_NAME } from "@storyhero/contracts";

export async function processRenderJob(
  prisma: PrismaClient,
  renderJobId: string,
  bullJobId: string,
): Promise<{ ok: boolean; skipped?: string }> {
  const started = Date.now();
  const job = await prisma.renderJob.findUnique({ where: { id: renderJobId } });
  if (!job) {
    return { ok: false, skipped: "render_job_not_found" };
  }
  if (job.status !== JobStatus.PENDING) {
    return { ok: true, skipped: `already_${job.status}` };
  }

  await prisma.renderJob.update({
    where: { id: renderJobId },
    data: { status: JobStatus.RUNNING, startedAt: new Date() },
  });

  try {
    switch (job.stage) {
      case PipelineStage.HERO_PREVIEW_GENERATION:
        await prisma.renderJob.update({
          where: { id: renderJobId },
          data: { status: JobStatus.SUCCEEDED, finishedAt: new Date(), lastError: null },
        });
        break;
      case PipelineStage.FINAL_RENDER:
      case PipelineStage.PDF_ASSEMBLY:
      case PipelineStage.PRINT_SUBMISSION:
      case PipelineStage.CUSTOMER_NOTIFICATION:
        await prisma.renderJob.update({
          where: { id: renderJobId },
          data: { status: JobStatus.SUCCEEDED, finishedAt: new Date(), lastError: null },
        });
        break;
      case PipelineStage.BOOK_PREVIEW_GENERATION: {
        const first = await prisma.bookPreview.findFirst({
          where: { bookProjectId: job.bookProjectId },
          orderBy: { createdAt: "desc" },
        });
        if (first) {
          await prisma.bookPreview.update({
            where: { id: first.id },
            data: { status: JobStatus.SUCCEEDED },
          });
        } else {
          await prisma.bookPreview.create({
            data: { bookProjectId: job.bookProjectId, status: JobStatus.SUCCEEDED },
          });
        }
        await prisma.renderJob.update({
          where: { id: renderJobId },
          data: { status: JobStatus.SUCCEEDED, finishedAt: new Date(), lastError: null },
        });
        break;
      }
      default:
        await prisma.renderJob.update({
          where: { id: renderJobId },
          data: { status: JobStatus.SUCCEEDED, finishedAt: new Date(), lastError: null },
        });
    }

    await prisma.jobExecutionLog.create({
      data: {
        queue: RENDER_QUEUE_NAME,
        jobName: "process-render",
        bullJobId,
        status: JobStatus.SUCCEEDED,
        durationMs: Date.now() - started,
        metadata: { renderJobId },
      },
    });
    return { ok: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await prisma.renderJob.update({
      where: { id: renderJobId },
      data: { status: JobStatus.FAILED, finishedAt: new Date(), lastError: message },
    });
    await prisma.jobExecutionLog.create({
      data: {
        queue: RENDER_QUEUE_NAME,
        jobName: "process-render",
        bullJobId,
        status: JobStatus.FAILED,
        durationMs: Date.now() - started,
        error: message,
        metadata: { renderJobId },
      },
    });
    throw e;
  }
}
