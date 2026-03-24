import { BullModule } from "@nestjs/bullmq";
import { Global, Module } from "@nestjs/common";
import { RENDER_QUEUE_NAME } from "@storyhero/contracts";
import { getEnv } from "../config/env";
import { connectionFromRedisUrl } from "./redis.util";
import { RenderQueueService } from "./render-queue.service";

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => ({
        connection: connectionFromRedisUrl(getEnv().REDIS_URL),
      }),
    }),
    BullModule.registerQueue({ name: RENDER_QUEUE_NAME }),
  ],
  providers: [RenderQueueService],
  exports: [BullModule, RenderQueueService],
})
export class RenderQueueModule {}
