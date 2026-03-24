import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { AdminIntegrationsService } from "./admin-integrations.service";
import { UpsertIntegrationDto } from "./dto/upsert-integration.dto";

@ApiTags("admin")
@Controller("admin/integrations")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminIntegrationsController {
  constructor(private readonly integrations: AdminIntegrationsService) {}

  @Get()
  @Roles("super_admin", "admin", "ops")
  list() {
    return this.integrations.list();
  }

  @Post()
  @Roles("super_admin")
  upsert(@CurrentUser() user: RequestUser, @Body() dto: UpsertIntegrationDto) {
    return this.integrations.upsert(user.userId, dto.provider, dto.secret);
  }

  @Post(":provider/test")
  @Roles("super_admin")
  testConnection(@CurrentUser() user: RequestUser, @Param("provider") provider: string) {
    return this.integrations.testConnection(user.userId, provider);
  }
}
