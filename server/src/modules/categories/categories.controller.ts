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
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Store } from '../../generated/prisma/client.js';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentStore } from '../stores/current-store.decorator.js';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  findAll(@CurrentStore() store: Store) {
    return this.categoriesService.findAll(store.id);
  }

  @Roles('STORE_ADMIN')
  @Post()
  create(@CurrentStore() store: Store, @Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(store.id, dto);
  }

  @Roles('STORE_ADMIN')
  @Patch(':id')
  update(
    @CurrentStore() store: Store,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(store.id, id, dto);
  }

  @Roles('STORE_ADMIN')
  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentStore() store: Store, @Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.remove(store.id, id);
  }
}
