import { Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { OrderStatus } from "@prisma/client";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { AdminOrdersService } from "./admin-orders.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";

@ApiTags("admin")
@Controller("admin/orders")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminOrdersController {
  constructor(private readonly adminOrders: AdminOrdersService) {}

  @Get()
  @Roles("super_admin", "admin", "ops", "support", "editor")
  list(@Query() pagination: PaginationQueryDto, @Query("status") status?: OrderStatus) {
    return this.adminOrders.list({ ...pagination, status });
  }

  @Post(":id/rerender-preview")
  @Roles("super_admin", "admin", "ops")
  @ApiOkResponse({ description: "Queue book preview render job" })
  rerenderPreview(@Param("id") id: string) {
    return this.adminOrders.rerenderPreview(id);
  }

  @Post(":id/rerender-final")
  @Roles("super_admin", "admin", "ops")
  rerenderFinal(@Param("id") id: string) {
    return this.adminOrders.rerenderFinal(id);
  }

  @Post(":id/resubmit-print")
  @Roles("super_admin", "admin", "ops")
  resubmitPrint(@Param("id") id: string) {
    return this.adminOrders.resubmitPrint(id);
  }

  @Get(":id")
  @Roles("super_admin", "admin", "ops", "support", "editor")
  getOne(@Param("id") id: string) {
    return this.adminOrders.getOne(id);
  }
}
