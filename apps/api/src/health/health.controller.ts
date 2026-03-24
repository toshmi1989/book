import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";

@ApiTags("health")
@Controller()
export class HealthController {
  @Get("health")
  @ApiOkResponse({ schema: { example: { ok: true, service: "api" } } })
  health() {
    return { ok: true, service: "api" };
  }
}
