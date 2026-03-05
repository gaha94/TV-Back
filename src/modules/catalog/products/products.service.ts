// src/modules/catalog/products/products.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { GxProductEntity } from './entities/gx-product.entity';
import { ProductsQueryDto } from './dto/products.query.dto';
import { ImagesService } from '../images/images.service';

function toNumberOrNull(v: any): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toNumberOrZero(v: any): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function trimOrEmpty(v: any): string {
  return (v ?? '').toString().trim();
}

function splitCSV(v?: string): string[] {
  if (!v) return [];
  return v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function uniqStrings(values: any[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const v of values) {
    const raw = trimOrEmpty(v);
    if (!raw) continue;

    const key = raw.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    out.push(raw);
  }

  return out;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(GxProductEntity)
    private readonly repo: Repository<GxProductEntity>,
    private readonly imagesService: ImagesService,
  ) {}

  private applyBaseAndFilters(
    qb: SelectQueryBuilder<GxProductEntity>,
    query: ProductsQueryDto,
  ) {
    qb.where('p.listed = :listed', { listed: 1 }).andWhere('p.hidden = :hidden', { hidden: 'N' });

    const brands = splitCSV(query.brand);
    const genders = splitCSV(query.gender);
    const models = splitCSV(query.model);
    const colors = splitCSV(query.color);
    const sizes = splitCSV(query.size);
    const lineCodes = splitCSV(query.lineCode);

    if (brands.length) qb.andWhere('p.brand IN (:...brands)', { brands });
    if (genders.length) qb.andWhere('p.gender IN (:...genders)', { genders });
    if (models.length) qb.andWhere('p.model IN (:...models)', { models });
    if (colors.length) qb.andWhere('p.color IN (:...colors)', { colors });
    if (sizes.length) qb.andWhere('p.size IN (:...sizes)', { sizes });
    if (lineCodes.length) qb.andWhere('p.lineCode IN (:...lineCodes)', { lineCodes });

    if (query.minPrice != null) qb.andWhere('p.price >= :minPrice', { minPrice: query.minPrice });
    if (query.maxPrice != null) qb.andWhere('p.price <= :maxPrice', { maxPrice: query.maxPrice });

    if (query.isOffer === true) qb.andWhere('p.isOffer = 1');
    if (query.isOffer === false) qb.andWhere('p.isOffer = 0');

    if (query.q) {
      const raw = query.q.trim();
      if (/^\d{6,}$/.test(raw)) {
        qb.andWhere('(p.barcode = :exact OR p.title LIKE :like OR p.description LIKE :like)', {
          exact: raw,
          like: `%${raw}%`,
        });
      } else {
        qb.andWhere('(p.title LIKE :like OR p.description LIKE :like OR p.barcode LIKE :like)', {
          like: `%${raw}%`,
        });
      }
    }

    return qb;
  }

  async getFilters(query: ProductsQueryDto = {}) {
    const base = this.repo.createQueryBuilder('p');
    base.leftJoin('p.lineRef', 'l');

    this.applyBaseAndFilters(base, query);

    const [brands, genders, models, colors, sizes, lines] = await Promise.all([
      base.clone().select('DISTINCT p.brand', 'value').andWhere("p.brand <> ''").orderBy('value', 'ASC').getRawMany(),
      base.clone().select('DISTINCT p.gender', 'value').andWhere("p.gender <> ''").orderBy('value', 'ASC').getRawMany(),
      base.clone().select('DISTINCT p.model', 'value').andWhere("p.model <> ''").orderBy('value', 'ASC').getRawMany(),
      base.clone().select('DISTINCT p.color', 'value').andWhere("p.color <> ''").orderBy('value', 'ASC').getRawMany(),
      base.clone().select('DISTINCT p.size', 'value').andWhere("p.size <> ''").orderBy('value', 'ASC').getRawMany(),
      base.clone()
        .distinct(true)
        .select('p.lineCode', 'code')
        .addSelect('l.title', 'name')
        .andWhere("p.lineCode <> ''")
        .orderBy('code', 'ASC')
        .getRawMany(),
    ]);

    const lineMap = new Map<string, { code: string; name: string }>();
    for (const x of lines) {
      const code = trimOrEmpty(x.code);
      if (!code) continue;
      if (!lineMap.has(code)) lineMap.set(code, { code, name: trimOrEmpty(x.name) });
    }

    return {
      brands: uniqStrings(brands.map((x) => x.value)),
      genders: uniqStrings(genders.map((x) => x.value)),
      models: uniqStrings(models.map((x) => x.value)),
      colors: uniqStrings(colors.map((x) => x.value)),
      sizes: uniqStrings(sizes.map((x) => x.value)),
      lines: Array.from(lineMap.values()),
    };
  }

  async findAll(query: ProductsQueryDto) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(60, Math.max(1, Number(query.limit ?? 20)));
    const skip = (page - 1) * limit;

    const qb = this.repo.createQueryBuilder('p');

    // ✅ te faltaba este join
    qb.leftJoin('p.lineRef', 'l');

    // ✅ main image: thumbnail si existe, si no la primera
    const thumb = qb.subQuery()
      .select('MIN(i1.idreg)')
      .from('gx_images', 'i1')
      .where('i1.ccodprod = p.id')
      .andWhere('i1.cimagen LIKE :thumb')
      .getQuery();

    const any = qb.subQuery()
      .select('MIN(i2.idreg)')
      .from('gx_images', 'i2')
      .where('i2.ccodprod = p.id')
      .getQuery();

    qb.addSelect(`COALESCE((${thumb}), (${any}))`, 'img_idreg')
      .setParameter('thumb', '%thumbnail%');

    qb.select([
      'p.id',
      'p.title',
      'p.barcode',
      'p.price',
      'p.discountPrice',
      'p.discountPercent',
      'p.brand',
      'p.gender',
      'p.model',
      'p.color',
      'p.size',
      'p.lineCode',
      'p.isOffer',
      'p.updatedAt',
      'l.title',
    ]);

    this.applyBaseAndFilters(qb, query);

    switch (query.sort) {
      case 'price_asc':
        qb.orderBy('p.price', 'ASC');
        break;
      case 'price_desc':
        qb.orderBy('p.price', 'DESC');
        break;
      case 'popular':
        qb.orderBy('p.updatedAt', 'DESC').addOrderBy('p.id', 'DESC');
        break;
      case 'newest':
      default:
        qb.orderBy('p.updatedAt', 'DESC').addOrderBy('p.id', 'DESC');
        break;
    }

    qb.skip(skip).take(limit);

    const { entities, raw } = await qb.getRawAndEntities();

    const items = entities.map((p, idx) => {
      (p as any).lineRef = { title: raw[idx]?.l_title };

      const imgId = raw[idx]?.img_idreg ? Number(raw[idx]?.img_idreg) : null;

      return {
        id: p.id,
        title: trimOrEmpty(p.title),
        barcode: trimOrEmpty(p.barcode),
        price: toNumberOrNull(p.price),
        discountPrice: toNumberOrNull(p.discountPrice),
        discountPercent: toNumberOrZero(p.discountPercent),
        isOffer: p.isOffer === 1,
        brand: trimOrEmpty(p.brand),
        gender: trimOrEmpty(p.gender),
        model: trimOrEmpty(p.model),
        color: trimOrEmpty(p.color),
        size: trimOrEmpty(p.size),
        line: {
          code: trimOrEmpty(p.lineCode),
          name: trimOrEmpty((p as any).lineRef?.title),
        },
        mainImageUrl: imgId ? `/api/images/${imgId}` : null,
        updatedAt: p.updatedAt,
      };
    });

    const total = await qb
      .clone()
      .skip(undefined as any)
      .take(undefined as any)
      .getCount();

    return {
      data: items,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const p = await this.repo.findOne({
      where: { id },
      relations: { lineRef: true },
    });

    if (!p) throw new NotFoundException('Producto no encontrado');

    // ✅ Traer imágenes del producto (y main inferida en ImagesService)
    const images = await this.imagesService.listByProduct(p.id);
    const main = images.find((x: any) => x.isMain) ?? images[0] ?? null;

    return {
      id: p.id,
      title: trimOrEmpty(p.title),
      barcode: trimOrEmpty(p.barcode),
      price: toNumberOrNull(p.price),
      discountPrice: toNumberOrNull(p.discountPrice),
      discountPercent: toNumberOrZero(p.discountPercent),
      isOffer: p.isOffer === 1,
      brand: trimOrEmpty(p.brand),
      gender: trimOrEmpty(p.gender),
      model: trimOrEmpty(p.model),
      color: trimOrEmpty(p.color),
      size: trimOrEmpty(p.size),
      description: trimOrEmpty(p.description),
      line: { code: trimOrEmpty(p.lineCode), name: trimOrEmpty(p.lineRef?.title) },

      // ✅ imágenes + principal
      images,
      mainImageUrl: main ? main.url : null,

      updatedAt: p.updatedAt,
    };
  }

  async findByBarcode(barcode: string) {
    const p = await this.repo.findOne({
      where: { barcode },
      relations: { lineRef: true },
    });

    if (!p) throw new NotFoundException('Producto no encontrado');

    const images = await this.imagesService.listByProduct(p.id);
    const main = images.find((x: any) => x.isMain) ?? images[0] ?? null;

    return {
      id: p.id,
      title: trimOrEmpty(p.title),
      barcode: trimOrEmpty(p.barcode),
      price: toNumberOrNull(p.price),
      discountPrice: toNumberOrNull(p.discountPrice),
      discountPercent: toNumberOrZero(p.discountPercent),
      isOffer: p.isOffer === 1,
      brand: trimOrEmpty(p.brand),
      gender: trimOrEmpty(p.gender),
      model: trimOrEmpty(p.model),
      color: trimOrEmpty(p.color),
      size: trimOrEmpty(p.size),
      description: trimOrEmpty(p.description),
      line: { code: trimOrEmpty(p.lineCode), name: trimOrEmpty(p.lineRef?.title) },

      images,
      mainImageUrl: main ? main.url : null,

      updatedAt: p.updatedAt,
    };
  }
}