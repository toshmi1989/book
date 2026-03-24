import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { MeService } from "./me.service";

@ApiTags("me")
@Controller()
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({
    schema: {
      example: {
        id: "…",
        email: "parent@example.com",
        kind: "CUSTOMER",
        roles: [] as string[],
      },
    },
  })
  me(@CurrentUser() user: RequestUser) {
    return this.meService.getMe(user.userId);
  }
}
