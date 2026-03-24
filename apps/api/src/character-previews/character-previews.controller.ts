import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CustomerGuard } from "../common/guards/customer.guard";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { CharacterPreviewsService } from "./character-previews.service";
import { GenerateCharacterPreviewDto } from "./dto/generate-character-preview.dto";

@ApiTags("character-previews")
@Controller("character-previews")
@UseGuards(JwtAuthGuard, CustomerGuard)
@ApiBearerAuth()
export class CharacterPreviewsController {
  constructor(private readonly characterPreviews: CharacterPreviewsService) {}

  @Post("generate")
  generate(@CurrentUser() user: RequestUser, @Body() dto: GenerateCharacterPreviewDto) {
    return this.characterPreviews.generate(user.userId, dto);
  }

  @Post(":id/select")
  select(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.characterPreviews.select(user.userId, id);
  }
}

