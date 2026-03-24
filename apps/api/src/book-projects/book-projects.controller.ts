import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CustomerGuard } from "../common/guards/customer.guard";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { BookProjectsService } from "./book-projects.service";
import { CreateBookProjectDto } from "./dto/create-book-project.dto";

@ApiTags("book-projects")
@Controller("book-projects")
@UseGuards(JwtAuthGuard, CustomerGuard)
@ApiBearerAuth()
export class BookProjectsController {
  constructor(private readonly bookProjects: BookProjectsService) {}

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateBookProjectDto) {
    return this.bookProjects.create(user.userId, dto);
  }

  @Post(":id/generate-preview")
  generatePreview(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.bookProjects.generatePreview(user.userId, id);
  }

  @Get(":id")
  getOne(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.bookProjects.getOne(user.userId, id);
  }
}
