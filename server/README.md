# Shoppy server

NestJS + PostgreSQL API for the Shoppy store.

## Run locally

```bash
# from the repo root: start postgres
docker compose up -d

# from this folder
cp .env.example .env
npm install
npm run start:dev
```

The API runs on http://localhost:4000/api. Check it with `GET /api/health`.

## Tests

```bash
npm test
npm run test:e2e
```
