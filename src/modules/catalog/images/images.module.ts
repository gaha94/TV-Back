import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImagesController } from './images.controller';
import { ImagesService } from './images.service';
import { GxImageEntity } from './entities/gx-image.entity';
import { ApiKeyGuard } from './guards/api-key.guard';

@Module({
  imports: [TypeOrmModule.forFeature([GxImageEntity])],
  controllers: [ImagesController],
  providers: [ImagesService, ApiKeyGuard],
  exports: [ImagesService],
})
export class ImagesModule {}