import { Module } from "@nestjs/common";
import { CharacterPreviewsController } from "./character-previews.controller";
import { CharacterPreviewsService } from "./character-previews.service";

@Module({
  controllers: [CharacterPreviewsController],
  providers: [CharacterPreviewsService],
})
export class CharacterPreviewsModule {}
