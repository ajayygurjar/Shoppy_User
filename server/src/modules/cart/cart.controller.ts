import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { Store } from '../../generated/prisma/client.js';
import { CurrentStore } from '../stores/current-store.decorator.js';
import type { AuthUser } from '../users/user.types.js';
import { CartService } from './cart.service.js';
import { SetQuantityDto } from './dto/set-quantity.dto.js';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentStore() store: Store, @CurrentUser() user: AuthUser) {
    return this.cartService.getCart(store.id, user.id);
  }

  @Put('items/:productId')
  setQuantity(
    @CurrentStore() store: Store,
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SetQuantityDto,
  ) {
    return this.cartService.setQuantity(
      store.id,
      user.id,
      productId,
      dto.quantity,
    );
  }

  @Delete('items/:productId')
  removeItem(
    @CurrentStore() store: Store,
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.cartService.removeItem(store.id, user.id, productId);
  }

  @Delete()
  @HttpCode(204)
  clear(@CurrentStore() store: Store, @CurrentUser() user: AuthUser) {
    return this.cartService.clear(store.id, user.id);
  }
}
