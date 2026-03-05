import { Controller, Get, Param } from '@nestjs/common';
import { LinesService } from './lines.service';

@Controller('lines')
export class LinesController {
  constructor(private readonly service: LinesService) {}

  // GET /lines
  @Get()
  findAll() {
    return this.service.findAll();
  }

  // GET /lines/:code
  @Get(':code')
  findOne(@Param('code') code: string) {
    return this.service.findOne(code);
  }
}
