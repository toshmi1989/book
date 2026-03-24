import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class PresignUploadDto {
  @ApiProperty({ example: "image/jpeg" })
  @IsString()
  @MaxLength(200)
  mimeType!: string;

  @ApiProperty({ example: 1_500_000 })
  @IsInt()
  @Min(1)
  @Max(25_000_000)
  sizeBytes!: number;

  @ApiPropertyOptional({ description: "e.g. child_photo" })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  purpose?: string;
}
