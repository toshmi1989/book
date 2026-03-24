import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { StoriesService } from "./stories.service";

@ApiTags("stories")
@Controller("stories")
export class StoriesController {
  constructor(private readonly stories: StoriesService) {}

  @Get()
  @ApiOkResponse({ description: "Published story templates" })
  list(
    @Query("skip", new DefaultValuePipe(0), ParseIntPipe) skip: number,
    @Query("take", new DefaultValuePipe(20), ParseIntPipe) take: number,
  ) {
    const safeTake = Math.min(Math.max(take, 1), 100);
    return this.stories.list({ skip: Math.max(skip, 0), take: safeTake });
  }

  @Get(":slug")
  @ApiOkResponse({ description: "Story detail with page templates" })
  getBySlug(@Param("slug") slug: string) {
    return this.stories.getBySlug(slug);
  }
}
