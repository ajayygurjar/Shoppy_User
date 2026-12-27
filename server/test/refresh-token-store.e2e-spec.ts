import { AuthenticationStorage } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types.js';
import { PrismaRefreshTokenStore } from './../src/modules/auth/refresh-token.store.js';
import { createTestApp } from './test-app.js';

// The auth package ships the rules a refresh token store has to follow.
// This runs them against our Postgres store, including the cases where
// the same token is used by several requests at the same moment.
describe('refresh token store', () => {
  let app: INestApplication<App>;
  let store: PrismaRefreshTokenStore;

  beforeAll(async () => {
    app = await createTestApp();
    store = app.get(PrismaRefreshTokenStore);
  });

  afterAll(async () => {
    await app.close();
  });

  it('is the store the app really uses', () => {
    expect(app.get(AuthenticationStorage).refreshTokens).toBe(store);
  });

  const cases = authenticationStoreContract(() => ({ refreshTokens: store }), {
    contracts: ['refreshTokens'],
    concurrent: true,
  });

  for (const contractCase of cases) {
    it(contractCase.name, () => contractCase.run());
  }
});
