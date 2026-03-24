import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class RefreshDto {
  @ApiProperty({ description: "Opaque refresh token from login/register response" })
  @IsString()
  @MinLength(32)
  refreshToken!: string;
}
