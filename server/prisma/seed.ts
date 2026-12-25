import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { categories, products, stores } from './seed-data.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const hasher = new PasswordHasher();

type SeedStore = (typeof stores)[number];

async function seedStore(seed: SeedStore) {
  // start clean so the seed can be run again and again
  // orders point at products and users, so they have to go first
  await prisma.order.deleteMany({ where: { store: { slug: seed.slug } } });
  await prisma.store.deleteMany({ where: { slug: seed.slug } });

  const store = await prisma.store.create({
    data: {
      name: seed.name,
      slug: seed.slug,
      domain: seed.domain,
      tagline: seed.tagline,
      supportEmail: seed.supportEmail,
    },
  });

  // each store sells its own set of categories
  const storeCategories = categories.filter((category) =>
    seed.categories.includes(category.slug),
  );
  const categoryIds: Record<string, string> = {};
  for (const category of storeCategories) {
    const saved = await prisma.category.create({
      data: { ...category, storeId: store.id },
    });
    categoryIds[category.slug] = saved.id;
  }

  const storeProducts = products.filter(
    (product) => categoryIds[product.category],
  );
  for (const product of storeProducts) {
    await prisma.product.create({
      data: {
        storeId: store.id,
        categoryId: categoryIds[product.category],
        title: product.title,
        description: product.description,
        price: product.price * 100,
        imageUrl: product.imageUrl,
        stock: 25,
      },
    });
  }

  // demo logins for local development only
  for (const user of seed.users) {
    await prisma.user.create({
      data: {
        storeId: store.id,
        email: user.email,
        name: user.name,
        role: user.role,
        passwordHash: await hasher.hash(user.password),
      },
    });
  }

  console.log(
    `seeded store "${store.name}" with ${storeCategories.length} categories and ${storeProducts.length} products`,
  );
}

async function main() {
  for (const store of stores) {
    await seedStore(store);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
