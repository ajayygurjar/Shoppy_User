# Shoppy

An online store for headphones, earbuds, speakers and smart watches.
One codebase can serve more than one store, each with its own products,
customers and orders.

## What is inside

| Folder | What it is |
| --- | --- |
| `client/` | The storefront. React, Redux Toolkit, React Router, Vite. |
| `server/` | The API. NestJS, TypeScript, Prisma, PostgreSQL. |
| `docker-compose.yml` | PostgreSQL for local development. |

## Run it locally

You need Node.js 22 or newer and Docker.

```bash
# 1. database
docker compose up -d

# 2. api, runs on http://localhost:4100
cd server
cp .env.example .env        # then fill in JWT_SECRET
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run start:dev

# 3. storefront, runs on http://localhost:5173
cd client
npm install
npm run dev
```

The storefront sends every `/api` request to the server through the Vite
dev proxy, so there is nothing to configure for local work. To point it at
another server, set `VITE_API_URL` in `client/.env`.

The seed adds two demo stores with products and demo logins. The logins
are listed in `server/README.md` together with all the API routes.

- Shoppy: http://localhost:5173
- Soundly: http://soundly.localhost:5173

Both are served by the same server and the same React build. The web
address decides which store you see.

## How the storefront works

- Products, categories, search and paging all come from the API.
- A guest keeps the cart in the browser. After login it is moved to the
  account, so it follows the user to other devices.
- Login keeps a short lived access token in memory and a refresh token in
  an httpOnly cookie. A page reload asks the server for a new access token.
- Prices and totals shown at checkout come from the server. The browser
  never sends a price.
- Placing an order sends an `Idempotency-Key`, so a double click cannot
  create two orders.

## Store admin

Admins use the same login form as customers. An account with the store
admin role is taken to `/admin` after login, where it can:

- add, edit and delete products
- add, edit and delete categories
- see every order of the store and move it forward: placed, processing,
  shipped, delivered, or cancel it

The platform owner also gets a Stores page to see all stores and open a
new one together with its first admin account.

The role is checked on the server for every request. The check in the
browser only decides which pages to show.

## Client folders

```
client/src
  api/         axios client, token refresh
  store/       redux slices: auth, cart, catalog
  hooks/       data loading hooks
  components/  layout, product, cart, auth, ui
  pages/       one file per route
  admin/       store admin pages
  styles/      theme, layout, components, pages
  utils/       price, date and colour helpers
```

## Tests

```bash
cd server
npm test            # unit tests
npm run test:e2e    # api tests against the database
npm run lint
```

The tests need the database from `docker compose up -d`.

GitHub Actions runs lint, build and all tests for the server and the
client on every push. The steps are in `.github/workflows/ci.yml`.

The API docs are at http://localhost:4100/api/docs when the server runs.
