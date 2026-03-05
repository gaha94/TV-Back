import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

import { GxProductEntity } from './entities/gx-product.entity';
import { GxLineEntity } from '../lines/entities/gx-line.entity';
import { ImagesModule } from '../images/images.module'; // ✅

@Module({
  imports: [
    TypeOrmModule.forFeature([GxProductEntity, GxLineEntity]),
    ImagesModule, // ✅
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}