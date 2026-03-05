// src/modules/catalog/products/products.controller.ts
import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsQueryDto } from './dto/products.query.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  // GET /products?page=1&limit=20&q=...&brand=...&color=...&minPrice=...&maxPrice=...&isOffer=true&sort=newest
  @Get()
  findAll(@Query() query: ProductsQueryDto) {
    return this.service.findAll(query);
  }

  // GET /products/filters?lineCode=...&q=...
  @Get('filters')
  getFilters(@Query() query: ProductsQueryDto) {
    return this.service.getFilters(query);
  }

  // GET /products/sku/1234567890123
  // IMPORTANTE: esta ruta debe ir ANTES de @Get(':id')
  @Get('sku/:barcode')
  findByBarcode(@Param('barcode') barcode: string) {
    return this.service.findByBarcode(barcode);
  }

  // GET /products/123
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // (opcional) Relacionados
  // @Get(':id/related')
  // related(@Param('id', ParseIntPipe) id: number) {
  //   return this.service.findRelated(id);
  // }
}
