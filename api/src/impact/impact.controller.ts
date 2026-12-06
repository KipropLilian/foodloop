import { Controller, Get } from '@nestjs/common';
import { ImpactService } from './impact.service';

@Controller('impact')
export class ImpactController {
  constructor(private readonly impactService: ImpactService) {}

  // Public: the food-rescue summary shown on the home page.
  @Get()
  summary() {
    return this.impactService.summary();
  }
}
