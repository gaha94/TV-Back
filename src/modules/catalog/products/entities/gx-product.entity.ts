import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { GxLineEntity } from '../../lines/entities/gx-line.entity';

@Entity({ name: 'gx_producto' })
export class GxProductEntity {
  @PrimaryGeneratedColumn({ name: 'ccodprod', type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'ctitprod', type: 'varchar', length: 80 })
  title!: string;

  @Index()
  @Column({ name: 'ccodbarr', type: 'varchar', length: 20, nullable: true })
  barcode!: string | null;

  // FK a gx_linea.ccodline (en tu tabla es char(10))
  @Index()
  @Column({ name: 'ccodline', type: 'char', length: 10 })
  lineCode!: string;

  // Relación: gx_producto.ccodline -> gx_linea.ccodline
  @ManyToOne(() => GxLineEntity, { nullable: false })
  @JoinColumn({ name: 'ccodline', referencedColumnName: 'code' })
  lineRef!: GxLineEntity;

  @Column({ name: 'linea', type: 'varchar', length: 45, nullable: true })
  lineName!: string | null;

  @Index()
  @Column({ name: 'marca', type: 'varchar', length: 45, nullable: true })
  brand!: string | null;

  @Column({ name: 'genero', type: 'varchar', length: 45, nullable: true })
  gender!: string | null;

  @Column({ name: 'modelo', type: 'varchar', length: 45, nullable: true })
  model!: string | null;

  @Column({ name: 'color', type: 'varchar', length: 45, nullable: true })
  color!: string | null;

  @Column({ name: 'descripcion', type: 'varchar', length: 45, nullable: true })
  description!: string | null;

  @Column({ name: 'talla', type: 'varchar', length: 3, nullable: true })
  size!: string | null;

  // decimal -> TypeORM lo maneja como string en JS
  @Column({
    name: 'ncpl1011',
    type: 'decimal',
    precision: 10,
    scale: 3,
    nullable: true,
  })
  price!: string | null;

  // flags útiles para tienda
  @Column({ name: 'listado', type: 'tinyint', unsigned: true, default: 1 })
  listed!: number; // 1/0

  @Column({ name: 'cocultar', type: 'char', length: 1, default: 'N' })
  hidden!: string; // 'N' / 'S'

  // Ofertas
  @Column({ name: 'bproducto_is_oferta', type: 'tinyint', unsigned: true, default: 0 })
  isOffer!: number; // 1/0

  @Column({
    name: 'nporcentaje_descuento',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
  })
  discountPercent!: string | null; // decimal -> string

  @Column({
    name: 'nprecio_descuento',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
  })
  discountPrice!: string | null; // decimal -> string

  @Column({ name: 'fhreg', type: 'timestamp' })
  updatedAt!: Date;
}