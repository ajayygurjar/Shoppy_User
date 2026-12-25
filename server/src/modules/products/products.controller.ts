import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Store } from '../../generated/prisma/client.js';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentStore } from '../stores/current-store.decorator.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ListProductsDto } from './dto/list-products.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  findAll(@CurrentStore() store: Store, @Query() query: ListProductsDto) {
    return this.productsService.findAll(store.id, query);
  }

  @Public()
  @Get(':id')
  findOne(
    @CurrentStore() store: Store,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.productsService.findOne(store.id, id);
  }

  @Roles('STORE_ADMIN')
  @Post()
  create(@CurrentStore() store: Store, @Body() dto: CreateProductDto) {
    return this.productsService.create(store.id, dto);
  }

  @Roles('STORE_ADMIN')
  @Patch(':id')
  update(
    @CurrentStore() store: Store,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(store.id, id, dto);
  }

  @Roles('STORE_ADMIN')
  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentStore() store: Store, @Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(store.id, id);
  }
}
