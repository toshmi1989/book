import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { AdminBookProjectsService } from "./admin-book-projects.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";

@ApiTags("admin")
@Controller("admin/book-projects")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminBookProjectsController {
  constructor(private readonly bookProjects: AdminBookProjectsService) {}

  @Get()
  @Roles("super_admin", "admin", "ops", "support", "editor")
  list(@Query() pagination: PaginationQueryDto) {
    return this.bookProjects.list(pagination);
  }

  @Get(":id")
  @Roles("super_admin", "admin", "ops", "support", "editor")
  getOne(@Param("id") id: string) {
    return this.bookProjects.getOne(id);
  }
}
