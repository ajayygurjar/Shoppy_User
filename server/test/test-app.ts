import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import cookieParser from 'cookie-parser';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// builds the app the same way main.ts does, for the e2e tests
export async function createTestApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    // cheaper hashing so the tests run fast
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>();
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();
  return app;
}
