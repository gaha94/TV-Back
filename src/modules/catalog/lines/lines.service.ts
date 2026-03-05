import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GxLineEntity } from './entities/gx-line.entity';

function trimOrEmpty(v: any): string {
  return (v ?? '').toString().trim();
}

@Injectable()
export class LinesService {
  constructor(
    @InjectRepository(GxLineEntity)
    private readonly repo: Repository<GxLineEntity>,
  ) {}

  async findAll() {
    // Para menú: normalmente quieres todas las líneas
    // Si luego quieres "solo activas", podemos filtrar por onoffX.
    const rows = await this.repo
      .createQueryBuilder('l')
      .orderBy('l.title', 'ASC') // propiedad (no columna)
      .getMany();

    return rows.map((l) => ({
      code: trimOrEmpty(l.code),
      name: trimOrEmpty(l.title),
    }));
  }

  async findOne(code: string) {
    const row = await this.repo.findOne({ where: { code } });
    if (!row) throw new NotFoundException('Línea no encontrada');

    return {
      code: trimOrEmpty(row.code),
      name: trimOrEmpty(row.title),
      field1: trimOrEmpty(row.field1),
      discountPercentLine: Number(row.discountPercentLine ?? 0),
      onoff: {
        onoff1: row.onoff1,
        onoff2: row.onoff2,
        onoff3: row.onoff3,
        onoff4: row.onoff4,
        onoff5: row.onoff5,
        onoff6: row.onoff6,
        onoff7: row.onoff7,
        onoff8: row.onoff8,
        onoff9: row.onoff9,
      },
    };
  }
}
