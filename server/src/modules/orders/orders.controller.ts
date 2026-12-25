import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { Store } from '../../generated/prisma/client.js';
import { CurrentStore } from '../stores/current-store.decorator.js';
import type { AuthUser } from '../users/user.types.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(
    @CurrentStore() store: Store,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.ordersService.create(store.id, user.id, dto, idempotencyKey);
  }

  @Get()
  findMine(@CurrentStore() store: Store, @CurrentUser() user: AuthUser) {
    return this.ordersService.findMine(store.id, user.id);
  }

  @Get(':id')
  findOne(
    @CurrentStore() store: Store,
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.findOneOfMine(store.id, user.id, id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(
    @CurrentStore() store: Store,
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.cancelMine(store.id, user.id, id);
  }
}
