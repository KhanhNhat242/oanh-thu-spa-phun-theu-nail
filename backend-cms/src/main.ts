import { RequestMethod, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  // Ảnh tải lên giữ đường dẫn "/media/<file>" như repo frontend; mọi API còn lại nằm dưới /api
  app.setGlobalPrefix('api', { exclude: [{ path: 'media/:file', method: RequestMethod.GET }] });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useBodyParser('json', { limit: '2mb' });

  const proxies = config.get<number>('TRUST_PROXY') ?? 0;
  if (proxies > 0) app.set('trust proxy', proxies);

  const origins = (config.get<string>('CORS_ORIGINS') ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (origins.length) app.enableCors({ origin: origins, credentials: true });

  app.enableShutdownHooks();
  await app.listen(config.get<number>('PORT') ?? 3000);
}
await bootstrap();
