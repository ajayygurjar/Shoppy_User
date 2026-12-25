import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(storeId: string, userId: string) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId, product: { storeId } },
      orderBy: { product: { title: 'asc' } },
      select: {
        quantity: true,
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            imageUrl: true,
            stock: true,
          },
        },
      },
    });

    // totals are always worked out here from the prices in the database
    let total = 0;
    let totalQuantity = 0;
    for (const item of items) {
      total += item.product.price * item.quantity;
      totalQuantity += item.quantity;
    }

    return { items, total, totalQuantity };
  }

  async setQuantity(
    storeId: string,
    userId: string,
    productId: string,
    quantity: number,
  ) {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, storeId },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    if (quantity > product.stock) {
      throw new ConflictException(`Only ${product.stock} left in stock`);
    }

    await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId, quantity },
      update: { quantity },
    });

    return this.getCart(storeId, userId);
  }

  async removeItem(storeId: string, userId: string, productId: string) {
    await this.prisma.cartItem.deleteMany({ where: { userId, productId } });
    return this.getCart(storeId, userId);
  }

  async clear(storeId: string, userId: string) {
    await this.prisma.cartItem.deleteMany({
      where: { userId, product: { storeId } },
    });
  }
}
