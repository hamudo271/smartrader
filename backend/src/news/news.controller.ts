import { Controller, Get, Query } from '@nestjs/common';
import { NewsService } from './news.service';

@Controller('news')
export class NewsController {
    constructor(private readonly newsService: NewsService) { }

    @Get()
    async getNews(@Query('limit') limit: number = 20, @Query('offset') offset: number = 0) {
        return this.newsService.getNews(Number(limit), Number(offset));
    }
}
