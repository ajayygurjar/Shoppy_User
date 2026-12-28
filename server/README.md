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

| Login | Password | Store | Role |
| --- | --- | --- | --- |
| super@shoppy.test | super12345 | Shoppy | platform owner |
| admin@shoppy.test | admin12345 | Shoppy | store admin |
| customer@shoppy.test | customer12345 | Shoppy | customer |
| admin@soundly.test | admin12345 | Soundly | store admin |

## API docs

With the server running, open http://localhost:4100/api/docs to see every
route, what it expects and what it returns. You can log in there and try
the routes from the page.

## Security notes

- Passwords are hashed with scrypt.
- The access token lasts 15 minutes. The refresh token sits in an httpOnly
  cookie and is swapped for a new one on every use.
- Refresh tokens are kept in Postgres as SHA-256 hashes, so a restart does
  not log anyone out. Using an old token again logs that login out
  everywhere, because it means the token was probably stolen.
- Register, login and refresh allow `AUTH_RATE_LIMIT` tries per minute
  from one address (10 by default) and answer 429 after that.
- Behind a proxy or load balancer set `TRUST_PROXY=1`, so the limit counts
  the visitor and not the proxy.

## Products and categories

| Route | Who | What it does |
| --- | --- | --- |
| `GET /api/categories` | anyone | categories with a product count |
| `POST /api/categories` | store admin | add a category |
| `PATCH /api/categories/:id` | store admin | edit a category |
| `DELETE /api/categories/:id` | store admin | delete an empty category |
| `GET /api/products` | anyone | list products |
| `GET /api/products/:id` | anyone | one product |
| `POST /api/products` | store admin | add a product |
| `PATCH /api/products/:id` | store admin | edit a product |
| `DELETE /api/products/:id` | store admin | delete a product |

`GET /api/products` takes `category` (slug), `search`, `limit` and `cursor`.
It returns `{ items, nextCursor }`. Send `nextCursor` back as `cursor` to get
the next page.

Prices are in paise, so 1599 rupees is `159900`.

## Cart, addresses and orders

All of these need a logged in user.

| Route | What it does |
| --- | --- |
| `GET /api/cart` | cart items with the total |
| `PUT /api/cart/items/:productId` | set the quantity of a product |
| `DELETE /api/cart/items/:productId` | remove a product |
| `DELETE /api/cart` | empty the cart |
| `GET /api/addresses` | saved addresses |
| `POST /api/addresses` | add an address |
| `DELETE /api/addresses/:id` | delete an address |
| `POST /api/orders` | place an order from the cart |
| `GET /api/orders` | my orders |
| `GET /api/orders/:id` | one of my orders |
| `POST /api/orders/:id/cancel` | cancel my order |
| `GET /api/admin/orders` | all orders of the store (store admin) |
| `PATCH /api/admin/orders/:id/status` | move an order forward (store admin) |

How an order is placed:

- the total is worked out on the server from the product prices
- stock is taken inside one database transaction, and only if enough is left
- title, price and image are copied onto the order so old orders never change
- send an `Idempotency-Key` header and a repeated request returns the same order
- cancelling an order puts the stock back

Order status moves one way: `PLACED -> PROCESSING -> SHIPPED -> DELIVERED`.
An order can be cancelled until it is shipped.

## Stores

One server runs many stores. Every product, category, user and order belongs
to one store, and every query is limited to the store of the request.

The store of a request is found in this order:

1. the `x-store` header with the store slug, if the client sends one
2. the web address the visitor opened, matched against the store domain
3. the `DEFAULT_STORE` setting

Behind a proxy the visited address is read from `x-forwarded-host`.

A logged in user can only use the store the account belongs to. The
platform owner (super admin) can work in every store.

| Route | What it does |
| --- | --- |
| `GET /api/store` | name and details of the current store (public) |
| `GET /api/stores` | all stores (platform owner) |
| `POST /api/stores` | open a store with its first admin (platform owner) |

The seed makes two stores. In development Shoppy is on
http://localhost:5173 and Soundly is on http://soundly.localhost:5173.

## Deploy

The `Dockerfile` builds an image that runs the API in production mode. On
start it applies any new database migrations and then starts the server.

```bash
docker build -t shoppy-api .
docker run -p 4100:4100 \
  -e DATABASE_URL=postgresql://user:password@host:5432/shoppy \
  -e JWT_SECRET=your-32-byte-secret \
  -e CLIENT_URL=https://your-shop.example.com \
  -e TRUST_PROXY=1 \
  shoppy-api
```

Serve the client and the API from the same web address, with the client
host passing `/api` on to this server. The login cookie is only sent to
the same site, and the web address is how the server knows which store
to show.
