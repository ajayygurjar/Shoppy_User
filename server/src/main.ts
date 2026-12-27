import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';

// the api docs page, open it at /api/docs
function setupDocs(app: NestExpressApplication) {
  const config = new DocumentBuilder()
    .setTitle('Shoppy API')
    .setDescription(
      'One API for many stores. Send the x-store header with a store slug, ' +
        'or call it from the web address of a store.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .addGlobalParameters({
      name: 'x-store',
      in: 'header',
      required: false,
      description: 'store slug, for example shoppy',
      schema: { type: 'string' },
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // behind a proxy the visitor's real address is in a header
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 0));

  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.enableShutdownHooks();
  app.enableCors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  setupDocs(app);

  await app.listen(process.env.PORT ?? 4100);
}
await bootstrap();
