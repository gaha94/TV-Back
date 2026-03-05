import { Controller, Get, Param, Post, Body, UseGuards, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ImagesService } from './images.service';
import { RegisterImageDto } from './dto/register-image.dto';
import { ApiKeyGuard } from './guards/api-key.guard';
import * as path from 'path';

@Controller('api')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  // Solo el software (o quien tenga API key) puede registrar
  @UseGuards(ApiKeyGuard)
  @Post('images/register')
  register(@Body() dto: RegisterImageDto) {
    return this.imagesService.register(dto);
  }

  // Para el front: sirve el archivo por idreg (sin exponer rutas)
  @Get('images/:idreg')
  async serve(@Param('idreg') idreg: string, @Res() res: Response) {
    const row = await this.imagesService.findById(Number(idreg));
    const abs = this.imagesService.buildAbsPath(row.cimagen);

    // ✅ compatible con Next Image optimizer
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.setHeader('Content-Disposition', 'inline');

    const ext = path.extname(row.cimagen).toLowerCase();
    if (ext === '.webp') res.type('image/webp');
    else if (ext === '.png') res.type('image/png');
    else res.type('image/jpeg');

    return res.sendFile(abs);
  }

  // Opcional: listar imágenes por producto
  @Get('products/:ccodprod/images')
  list(@Param('ccodprod') ccodprod: string) {
    return this.imagesService.listByProduct(Number(ccodprod));
  }
}