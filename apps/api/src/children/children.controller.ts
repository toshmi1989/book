import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CustomerGuard } from "../common/guards/customer.guard";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { ChildrenService } from "./children.service";
import { CreateChildDto } from "./dto/create-child.dto";
import { UpdateChildDto } from "./dto/update-child.dto";

@ApiTags("children")
@Controller("children")
@UseGuards(JwtAuthGuard, CustomerGuard)
@ApiBearerAuth()
export class ChildrenController {
  constructor(private readonly children: ChildrenService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.children.list(user.userId);
  }

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateChildDto) {
    return this.children.create(user.userId, dto);
  }

  @Get(":id")
  getOne(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.children.getOne(user.userId, id);
  }

  @Patch(":id")
  update(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: UpdateChildDto) {
    return this.children.update(user.userId, id, dto);
  }
}
