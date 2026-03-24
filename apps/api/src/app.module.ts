import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { envSchema } from "./config/env.schema";
import { AdminModule } from "./admin/admin.module";
import { AuditModule } from "./audit/audit.module";
import { AuthModule } from "./auth/auth.module";
import { BookProjectsModule } from "./book-projects/book-projects.module";
import { CharacterPreviewsModule } from "./character-previews/character-previews.module";
import { ChildrenModule } from "./children/children.module";
import { CustomersModule } from "./customers/customers.module";
import { HealthModule } from "./health/health.module";
import { MeModule } from "./me/me.module";
import { OrdersModule } from "./orders/orders.module";
import { PlatformModule } from "./platform/platform.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RenderQueueModule } from "./queue/render-queue.module";
import { StoriesModule } from "./stories/stories.module";
import { UploadsModule } from "./uploads/uploads.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (cfg) => envSchema.parse({ ...process.env, ...cfg }),
    }),
    PrismaModule,
    PlatformModule,
    AuditModule,
    RenderQueueModule,
    CustomersModule,
    AuthModule,
    AdminModule,
    MeModule,
    StoriesModule,
    ChildrenModule,
    UploadsModule,
    BookProjectsModule,
    CharacterPreviewsModule,
    OrdersModule,
    HealthModule,
  ],
})
export class AppModule {}
