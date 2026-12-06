import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set (see api/.env.example)');
  }

  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Allow the web app to call the API. Set CORS_ORIGIN to the deployed web URL in production.
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? true });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
