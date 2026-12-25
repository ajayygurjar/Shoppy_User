import { Body, Controller, Get, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Store } from '../../generated/prisma/client.js';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentStore } from './current-store.decorator.js';
import { CreateStoreDto } from './dto/create-store.dto.js';
import { StoresService } from './stores.service.js';

@Controller()
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  // the storefront asks this first, to know which store it is showing
  @Public()
  @Get('store')
  current(@CurrentStore() store: Store) {
    return {
      name: store.name,
      slug: store.slug,
      tagline: store.tagline,
      supportEmail: store.supportEmail,
    };
  }

  @Roles('SUPER_ADMIN')
  @Get('stores')
  findAll() {
    return this.storesService.findAll();
  }

  @Roles('SUPER_ADMIN')
  @Post('stores')
  create(@Body() dto: CreateStoreDto) {
    return this.storesService.create(dto);
  }
}
