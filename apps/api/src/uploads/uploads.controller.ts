import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CustomerGuard } from "../common/guards/customer.guard";
import type { RequestUser } from "../auth/strategies/jwt-access.strategy";
import { CompleteUploadDto } from "./dto/complete-upload.dto";
import { PresignUploadDto } from "./dto/presign-upload.dto";
import { UploadsService } from "./uploads.service";

@ApiTags("uploads")
@Controller("uploads")
@UseGuards(JwtAuthGuard, CustomerGuard)
@ApiBearerAuth()
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post("presign")
  presign(@CurrentUser() user: RequestUser, @Body() dto: PresignUploadDto) {
    return this.uploads.presign(user.userId, dto);
  }

  @Post("complete")
  complete(@CurrentUser() user: RequestUser, @Body() dto: CompleteUploadDto) {
    return this.uploads.complete(user.userId, dto);
  }
}
