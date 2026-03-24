import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { RolesGuard } from "../auth/guards/roles.guard";
import { AdminAuditLogsController } from "./admin-audit-logs.controller";
import { AdminAuditLogsService } from "./admin-audit-logs.service";
import { AdminBookProjectsController } from "./admin-book-projects.controller";
import { AdminBookProjectsService } from "./admin-book-projects.service";
import { AdminDashboardController } from "./admin-dashboard.controller";
import { AdminDashboardService } from "./admin-dashboard.service";
import { AdminIntegrationsController } from "./admin-integrations.controller";
import { AdminIntegrationsService } from "./admin-integrations.service";
import { AdminOrdersController } from "./admin-orders.controller";
import { AdminOrdersService } from "./admin-orders.service";

@Module({
  imports: [AuthModule],
  controllers: [
    AdminDashboardController,
    AdminOrdersController,
    AdminBookProjectsController,
    AdminAuditLogsController,
    AdminIntegrationsController,
  ],
  providers: [
    RolesGuard,
    AdminDashboardService,
    AdminOrdersService,
    AdminBookProjectsService,
    AdminAuditLogsService,
    AdminIntegrationsService,
  ],
})
export class AdminModule {}
