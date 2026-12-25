import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { OrderStatus } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { isDuplicateError } from '../../utils/prisma-errors.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';

// which status an order is allowed to move to next
const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    storeId: string,
    userId: string,
    dto: CreateOrderDto,
    idempotencyKey?: string,
  ) {
    if (idempotencyKey) {
      const existing = await this.findByKey(userId, idempotencyKey);
      if (existing) {
        return existing;
      }
    }

    const address = await this.prisma.address.findFirst({
      where: { id: dto.addressId, userId },
    });
    if (!address) {
      throw new BadRequestException('Delivery address not found');
    }
    const deliveryAddress = [
      address.line1,
      address.line2,
      address.city,
      `${address.state} - ${address.pincode}`,
      `Phone: ${address.phone}`,
    ]
      .filter(Boolean)
      .join(', ');

    try {
      // everything below happens together or not at all
      return await this.prisma.$transaction(async (tx) => {
        const cartItems = await tx.cartItem.findMany({
          where: { userId, product: { storeId } },
          include: { product: true },
        });
        if (cartItems.length === 0) {
          throw new BadRequestException('Your cart is empty');
        }

        // take the stock only if enough is left, this is what stops two
        // customers from buying the last item at the same time
        for (const item of cartItems) {
          const result = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (result.count === 0) {
            throw new ConflictException(
              `"${item.product.title}" does not have enough stock`,
            );
          }
        }

        // the total comes from our own prices, never from the client
        let total = 0;
        for (const item of cartItems) {
          total += item.product.price * item.quantity;
        }

        const order = await tx.order.create({
          data: {
            storeId,
            userId,
            paymentMethod: dto.paymentMethod,
            total,
            deliveryAddress,
            idempotencyKey,
            items: {
              create: cartItems.map((item) => ({
                productId: item.productId,
                title: item.product.title,
                price: item.product.price,
                imageUrl: item.product.imageUrl,
                quantity: item.quantity,
              })),
            },
          },
          include: { items: true },
        });

        await tx.cartItem.deleteMany({
          where: { userId, product: { storeId } },
        });

        return order;
      });
    } catch (error) {
      // two requests with the same key arrived together, return the winner
      if (idempotencyKey && isDuplicateError(error)) {
        return this.findByKey(userId, idempotencyKey);
      }
      throw error;
    }
  }

  findMine(storeId: string, userId: string) {
    return this.prisma.order.findMany({
      where: { storeId, userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneOfMine(storeId: string, userId: string, id: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, storeId, userId },
      include: { items: true },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  findAllForStore(storeId: string, status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: { storeId, status },
      include: { items: true, user: { select: { email: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  // a customer cancelling their own order
  cancelMine(storeId: string, userId: string, id: string) {
    return this.changeStatus({ id, storeId, userId }, 'CANCELLED');
  }

  // a store admin moving any order of the store forward
  updateStatus(storeId: string, id: string, status: OrderStatus) {
    return this.changeStatus({ id, storeId }, status);
  }

  private async changeStatus(
    where: { id: string; storeId: string; userId?: string },
    newStatus: OrderStatus,
  ) {
    const order = await this.prisma.order.findFirst({ where });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (!NEXT_STATUS[order.status].includes(newStatus)) {
      throw new ConflictException(
        `An order that is ${order.status} cannot become ${newStatus}`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // only update if the status is still what we just read
      const result = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: { status: newStatus },
      });
      if (result.count === 0) {
        throw new ConflictException('The order was changed, please try again');
      }

      if (newStatus === 'CANCELLED') {
        const items = await tx.orderItem.findMany({
          where: { orderId: order.id },
        });
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      return tx.order.findUnique({
        where: { id: order.id },
        include: { items: true },
      });
    });
  }

  private findByKey(userId: string, idempotencyKey: string) {
    return this.prisma.order.findFirst({
      where: { userId, idempotencyKey },
      include: { items: true },
    });
  }
}
