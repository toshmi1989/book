import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class GenerateCharacterPreviewDto {
  @ApiProperty()
  @IsUUID()
  bookProjectId!: string;

  @ApiProperty({ description: "Uploaded photo asset id" })
  @IsUUID()
  assetId!: string;
}
