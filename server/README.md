# Shoppy server

NestJS + PostgreSQL API for the Shoppy store.

## Run locally

```bash
# from the repo root: start postgres (runs on port 5434)
docker compose up -d

# from this folder
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run start:dev
```

The API runs on http://localhost:4100/api. Check it with `GET /api/health`.

## Folder structure

```
prisma/          database schema, migrations and seed data
src/prisma/      database connection used by every module
src/modules/     one folder per feature (health, auth, products, ...)
test/            end to end tests
```

## Tests

```bash
npm test
npm run test:e2e
```

## Auth

| Route | What it does |
| --- | --- |
| `POST /api/auth/register` | create a customer account |
| `POST /api/auth/login` | log in, returns an access token |
| `POST /api/auth/refresh` | get a new access token using the refresh cookie |
| `POST /api/auth/logout` | end the session |
| `GET /api/auth/me` | the logged in user |

Every route needs a logged in user unless it is marked `@Public()`.
Admin only routes use `@Roles('STORE_ADMIN')`.

The store is picked with the `x-store` header (the store slug). Without the
header the store from `DEFAULT_STORE` is used.

Demo logins created by the seed (local development only):

- admin@shoppy.test / admin12345
- customer@shoppy.test / customer12345
