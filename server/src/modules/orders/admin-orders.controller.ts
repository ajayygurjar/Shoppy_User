import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { OrderStatus, type Store } from '../../generated/prisma/client.js';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentStore } from '../stores/current-store.decorator.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { OrdersService } from './orders.service.js';

@Roles('STORE_ADMIN')
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  findAll(
    @CurrentStore() store: Store,
    @Query('status', new ParseEnumPipe(OrderStatus, { optional: true }))
    status?: OrderStatus,
  ) {
    return this.ordersService.findAllForStore(store.id, status);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentStore() store: Store,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.ordersService.updateStatus(store.id, id, dto.status);
  }
}
