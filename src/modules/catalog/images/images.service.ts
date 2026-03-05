import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs/promises';

import { GxImageEntity } from './entities/gx-image.entity';
import { RegisterImageDto } from './dto/register-image.dto';

@Injectable()
export class ImagesService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(GxImageEntity)
    private readonly imagesRepo: Repository<GxImageEntity>,
  ) {}

  getBaseDir() {
    const baseDir = this.config.get<string>('IMAGES_BASE_DIR');
    if (!baseDir) throw new BadRequestException('IMAGES_BASE_DIR no está configurado');
    return baseDir;
  }

  /**
   * Registra o actualiza una imagen que YA fue subida a:
   * IMAGES_BASE_DIR/<filename>
   *
   * - No usamos "detalle" porque en tu tabla hoy está en "0".
   * - Usamos ccodprod + filename para evitar duplicados.
   * - Guardamos en cimagen SOLO el filename (recomendado).
   */
  async register(dto: RegisterImageDto) {
    const filename = path.basename(dto.filename); // seguridad + soporta si mandan path
    const absPath = path.join(this.getBaseDir(), filename);

    try {
      await fs.access(absPath);
    } catch {
      throw new NotFoundException(`Archivo no existe en servidor: ${filename}`);
    }

    // si ya existe el mismo archivo para ese producto, no duplicar
    const existing = await this.imagesRepo.findOne({
      where: { ccodprod: dto.ccodprod, cimagen: filename },
    });

    if (existing) {
      // opcional: actualiza marca/barcode si vinieron
      existing.marca = dto.marca ?? existing.marca;
      existing.ccodbarr = dto.ccodbarr ?? existing.ccodbarr;
      await this.imagesRepo.save(existing);

      return { ok: true, idreg: existing.idreg, ccodprod: dto.ccodprod, path: filename };
    }

    const created = this.imagesRepo.create({
      ccodprod: dto.ccodprod,
      cimagen: filename,  // ✅ guardamos solo filename
      detalle: '0',
      ccodbarr: dto.ccodbarr,
      marca: dto.marca,
    });

    const saved = await this.imagesRepo.save(created);

    return { ok: true, idreg: saved.idreg, ccodprod: dto.ccodprod, path: filename };
  }

  async findById(idreg: number) {
    const row = await this.imagesRepo.findOne({ where: { idreg } });
    if (!row) throw new NotFoundException('Imagen no encontrada');
    return row;
  }

  async listByProduct(ccodprod: number) {
    const rows = await this.imagesRepo.find({
      where: { ccodprod },
      order: { idreg: 'ASC' as any },
    });

    const mapped = rows.map((r) => {
      const filename = path.basename(r.cimagen);
      const lower = filename.toLowerCase();

      return {
        idreg: r.idreg,
        ccodprod: r.ccodprod,
        filename,
        // heurística 1: si tiene "thumbnail" en el nombre
        isMain: lower.includes('thumbnail'),
        url: `/api/images/${r.idreg}`,
      };
    });

    // ✅ heurística 2: si ninguna fue main, la primera se vuelve main
    if (mapped.length > 0 && !mapped.some((x) => x.isMain)) {
      mapped[0].isMain = true;
    }

    // orden: main primero, luego por idreg
    mapped.sort((a, b) => Number(b.isMain) - Number(a.isMain) || a.idreg - b.idreg);

    return mapped;
  }

  buildAbsPath(cimagenFromDb: string) {
    // ✅ clave: tu BD tiene rutas tipo ../web/.../archivo.jpg
    const filename = path.basename(cimagenFromDb);
    return path.join(this.getBaseDir(), filename);
  }
}