import { InjectQueue } from "@nestjs/bullmq";
import { Injectable, Logger } from "@nestjs/common";
import { Queue } from "bullmq";
import { RENDER_QUEUE_NAME, type RenderJobMessage } from "@storyhero/contracts";

@Injectable()
export class RenderQueueService {
  private readonly log = new Logger(RenderQueueService.name);

  constructor(@InjectQueue(RENDER_QUEUE_NAME) private readonly queue: Queue<RenderJobMessage>) {}

  async enqueueRenderJob(renderJobId: string) {
    const payload: RenderJobMessage = { renderJobId };
    await this.queue.add("process-render", payload, {
      jobId: `bull-render-${renderJobId}`,
      attempts: 5,
      backoff: { type: "exponential", delay: 4000 },
      removeOnComplete: { count: 2000 },
      removeOnFail: { count: 5000 },
    });
    this.log.log(`Enqueued render job ${renderJobId}`);
  }
}
