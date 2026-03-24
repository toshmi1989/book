import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { AdminAuditLogsService } from "./admin-audit-logs.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";

@ApiTags("admin")
@Controller("admin/audit-logs")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminAuditLogsController {
  constructor(private readonly auditLogs: AdminAuditLogsService) {}

  @Get()
  @Roles("super_admin", "admin", "ops", "support")
  list(
    @Query() pagination: PaginationQueryDto,
    @Query("action") action?: string,
    @Query("resource") resource?: string,
  ) {
    return this.auditLogs.list({ ...pagination, action, resource });
  }
}
