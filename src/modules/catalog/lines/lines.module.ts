import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LinesController } from './lines.controller';
import { LinesService } from './lines.service';
import { GxLineEntity } from './entities/gx-line.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GxLineEntity])],
  controllers: [LinesController],
  providers: [LinesService],
  exports: [LinesService],
})
export class LinesModule {}
