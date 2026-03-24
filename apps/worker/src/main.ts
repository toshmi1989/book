import "./load-env.js";
import { RENDER_QUEUE_NAME, type RenderJobMessage } from "@storyhero/contracts";
import { PrismaClient } from "@prisma/client";
import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { processRenderJob } from "./processors/process-render-job.js";

const redisUrl = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";

const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
});

const prisma = new PrismaClient();

const worker = new Worker<RenderJobMessage>(
  RENDER_QUEUE_NAME,
  async (job) => {
    const { renderJobId } = job.data;
    return processRenderJob(prisma, renderJobId, String(job.id));
  },
  { connection },
);

worker.on("failed", (job, err) => {
  // eslint-disable-next-line no-console
  console.error("Job failed", job?.id, err);
});

worker.on("completed", (job) => {
  // eslint-disable-next-line no-console
  console.log("Job completed", job.id);
});

// eslint-disable-next-line no-console
console.log(`Worker listening on queue "${RENDER_QUEUE_NAME}" (${redisUrl})`);

async function shutdown() {
  await worker.close();
  await prisma.$disconnect();
  connection.disconnect();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
