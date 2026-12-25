import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { categories, products } from './seed-data.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // start clean so the seed can be run again and again
  // orders point at products and users, so they have to go first
  await prisma.order.deleteMany({ where: { store: { slug: 'shoppy' } } });
  await prisma.store.deleteMany({ where: { slug: 'shoppy' } });

  const store = await prisma.store.create({
    data: { name: 'Shoppy', slug: 'shoppy' },
  });

  const categoryIds: Record<string, string> = {};
  for (const category of categories) {
    const saved = await prisma.category.create({
      data: { ...category, storeId: store.id },
    });
    categoryIds[category.slug] = saved.id;
  }

  for (const product of products) {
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
  const hasher = new PasswordHasher();
  await prisma.user.createMany({
    data: [
      {
        storeId: store.id,
        email: 'admin@shoppy.test',
        name: 'Store Admin',
        role: 'STORE_ADMIN',
        passwordHash: await hasher.hash('admin12345'),
      },
      {
        storeId: store.id,
        email: 'customer@shoppy.test',
        name: 'Demo Customer',
        role: 'CUSTOMER',
        passwordHash: await hasher.hash('customer12345'),
      },
    ],
  });

  console.log(
    `seeded store "${store.name}" with ${categories.length} categories and ${products.length} products`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
