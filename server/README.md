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
