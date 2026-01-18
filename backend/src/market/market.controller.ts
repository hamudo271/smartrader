import { Controller, Get } from '@nestjs/common';
import { MarketService } from './market.service';

@Controller('market')
export class MarketController {
    constructor(private readonly marketService: MarketService) { }

    @Get()
    async getMarketData() {
        return this.marketService.getMarketData();
    }

    @Get('fear-greed')
    async getFearGreedIndex() {
        return this.marketService.getFearGreedIndex();
    }
}
