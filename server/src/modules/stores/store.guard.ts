import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service.js';

// Finds which store the request is for and puts it on the request.
// A logged in user can only use the store their account belongs to.
@Injectable()
export class StoreGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const header = request.headers['x-store'];
    const slug =
      typeof header === 'string'
        ? header
        : this.config.get<string>('DEFAULT_STORE', 'shoppy');

    const store = await this.prisma.store.findUnique({ where: { slug } });
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    request.store = store;

    const user = request.user;
    const isOtherStore = user && user.storeId !== store.id;
    if (isOtherStore && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('This account belongs to another store');
    }

    return true;
  }
}
