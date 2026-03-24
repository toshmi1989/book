import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class CreateBookProjectDto {
  @ApiProperty()
  @IsUUID()
  storyTemplateId!: string;

  @ApiProperty()
  @IsUUID()
  childProfileId!: string;
}
