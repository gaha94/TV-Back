import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity({ name: 'gx_images' })
@Index(['ccodprod'])
@Index(['ccodbarr'])
@Index(['marca'])
export class GxImageEntity {
  @PrimaryGeneratedColumn({ name: 'idreg', type: 'int', unsigned: true })
  idreg!: number;

  @Column({ name: 'ccodprod', type: 'int' })
  ccodprod!: number;

  @Column({ name: 'cimagen', type: 'varchar', length: 255 })
  cimagen!: string;

  // en tu data está "0" en todos, así que lo dejamos string (no dependemos de esto)
  @Column({ name: 'detalle', type: 'varchar', length: 45, default: '0' })
  detalle!: string;

  @Column({ name: 'ccodbarr', type: 'varchar', length: 20, nullable: true })
  ccodbarr?: string;

  @Column({ name: 'marca', type: 'varchar', length: 45, nullable: true })
  marca?: string;
}