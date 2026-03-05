// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductsModule } from './modules/catalog/products/products.module';
import { LinesModule } from './modules/catalog/lines/lines.module';
import { ImagesModule } from './modules/catalog/images/images.module';

@Module({
  imports: [
    // .env
    ConfigModule.forRoot({ isGlobal: true }),

    // DB MySQL
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false, // ✅ no tocar estructura legacy
      }),
    }),

    // módulos
    LinesModule,
    ProductsModule,
    ImagesModule,
  ],
})
export class AppModule {}
