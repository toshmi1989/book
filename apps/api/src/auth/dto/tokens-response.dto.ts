import { ApiProperty } from "@nestjs/swagger";

export class TokensResponseDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty()
  refreshToken!: string;

  @ApiProperty({ description: "Access token lifetime in seconds" })
  expiresIn!: number;
}
