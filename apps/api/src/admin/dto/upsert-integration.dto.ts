import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class UpsertIntegrationDto {
  @ApiProperty({ example: "stripe" })
  @IsString()
  @MinLength(2)
  @MaxLength(64)
  provider!: string;

  @ApiProperty({ description: "Raw secret value — never returned after save" })
  @IsString()
  @MinLength(1)
  @MaxLength(8192)
  secret!: string;
}
