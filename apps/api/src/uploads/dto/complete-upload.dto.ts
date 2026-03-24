import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from "class-validator";

export class CompleteUploadDto {
  @ApiProperty()
  @IsUUID()
  uploadSessionId!: string;

  @ApiProperty({ description: "Object key returned from presign" })
  @IsString()
  @MaxLength(1024)
  objectKey!: string;

  @ApiProperty({ example: "image/jpeg" })
  @IsString()
  @MaxLength(200)
  mimeType!: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(25_000_000)
  sizeBytes!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(128)
  checksumSha256?: string;
}
