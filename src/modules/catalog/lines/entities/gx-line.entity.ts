import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity({ name: 'gx_linea' })
export class GxLineEntity {
  @PrimaryColumn({ name: 'ccodline', type: 'char', length: 10 })
  code!: string;

  @Column({ name: 'ctitline', type: 'char', length: 45 })
  title!: string;

  @Column({ name: 'campo1', type: 'varchar', length: 45 })
  field1!: string;

  @Column({ name: 'pordsctol', type: 'decimal', precision: 10, scale: 2 })
  discountPercentLine!: string;

  @Column({ name: 'onoff1', type: 'tinyint', unsigned: true })
  onoff1!: number;

  @Column({ name: 'onoff2', type: 'tinyint', unsigned: true })
  onoff2!: number;

  @Column({ name: 'onoff3', type: 'tinyint', unsigned: true })
  onoff3!: number;

  @Column({ name: 'onoff4', type: 'tinyint', unsigned: true })
  onoff4!: number;

  @Column({ name: 'onoff5', type: 'tinyint', unsigned: true })
  onoff5!: number;

  @Column({ name: 'onoff6', type: 'tinyint', unsigned: true })
  onoff6!: number;

  @Column({ name: 'onoff7', type: 'tinyint', unsigned: true })
  onoff7!: number;

  @Column({ name: 'onoff8', type: 'tinyint', unsigned: true })
  onoff8!: number;

  @Column({ name: 'onoff9', type: 'tinyint', unsigned: true })
  onoff9!: number;
}
