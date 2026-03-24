import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class CheckoutSessionDto {
  @ApiProperty()
  @IsUUID()
  orderId!: string;
}
