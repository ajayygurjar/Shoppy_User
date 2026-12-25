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
