import { IsInt, IsNotEmpty, IsString, Matches, Min } from 'class-validator';

export class RegisterImageDto {
  @IsInt()
  @Min(1)
  ccodprod!: number;

  // opcional: si lo quieres manejar después
  // @IsString()
  // @IsNotEmpty()
  // detalle!: string;

  @IsString()
  @IsNotEmpty()
  // acepta letras, números, guiones, guion bajo, puntos, y extensión imagen
  @Matches(/^[A-Za-z0-9._-]{3,180}\.(webp|jpg|jpeg|png)$/)
  filename!: string;

  // opcional: si quieres registrarlo también
  @IsString()
  @IsNotEmpty()
  ccodbarr!: string;

  @IsString()
  @IsNotEmpty()
  marca!: string;
}