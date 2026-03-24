import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CustomerGuard } from "../common/guards/customer.guard";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { CheckoutSessionDto } from "./dto/checkout-session.dto";
import { OrdersService } from "./orders.service";

@ApiTags("orders")
@Controller()
@UseGuards(JwtAuthGuard, CustomerGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get("orders")
  list(@CurrentUser() user: RequestUser) {
    return this.orders.list(user.userId);
  }

  @Get("orders/:id")
  getOne(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.orders.getOne(user.userId, id);
  }

  @Post("checkout/session")
  checkout(@CurrentUser() user: RequestUser, @Body() dto: CheckoutSessionDto) {
    return this.orders.createCheckoutSession(user.userId, dto.orderId);
  }
}
