import { Module } from "@nestjs/common";
import { BookProjectsController } from "./book-projects.controller";
import { BookProjectsService } from "./book-projects.service";

@Module({
  controllers: [BookProjectsController],
  providers: [BookProjectsService],
})
export class BookProjectsModule {}
