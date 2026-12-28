import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { ListProductsDto } from './dto/list-products.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';

const DEFAULT_PAGE_SIZE = 12;

const withCategory = {
  category: { select: { id: true, name: true, slug: true } },
} as const;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(storeId: string, query: ListProductsDto) {
    const limit = query.limit ?? DEFAULT_PAGE_SIZE;

    const where = {
      storeId,
      category: query.category ? { slug: query.category } : undefined,
      title: query.search
        ? { contains: query.search, mode: 'insensitive' as const }
        : undefined,
    };

    // total is the number of products that match, on all pages together
    const total = await this.prisma.product.count({ where });

    // ask for one extra row, if it comes back there is another page
    const rows = await this.prisma.product.findMany({
      where,
      include: withCategory,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      cursor: query.cursor ? { id: query.cursor } : undefined,
      skip: query.cursor ? 1 : 0,
    });

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return { items, nextCursor, total };
  }

  async findOne(storeId: string, id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, storeId },
      include: withCategory,
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async create(storeId: string, dto: CreateProductDto) {
    await this.checkCategory(storeId, dto.categoryId);

    return this.prisma.product.create({
      data: {
        storeId,
        categoryId: dto.categoryId,
        title: dto.title,
        description: dto.description,
        price: dto.price,
        imageUrl: dto.imageUrl,
        stock: dto.stock,
      },
      include: withCategory,
    });
  }

  async update(storeId: string, id: string, dto: UpdateProductDto) {
    if (dto.categoryId) {
      await this.checkCategory(storeId, dto.categoryId);
    }

    const result = await this.prisma.product.updateMany({
      where: { id, storeId },
      data: dto,
    });
    if (result.count === 0) {
      throw new NotFoundException('Product not found');
    }

    return this.findOne(storeId, id);
  }

  async remove(storeId: string, id: string) {
    const result = await this.prisma.product.deleteMany({
      where: { id, storeId },
    });
    if (result.count === 0) {
      throw new NotFoundException('Product not found');
    }
  }

  // a product can only be put in a category of the same store
  private async checkCategory(storeId: string, categoryId: string) {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, storeId },
    });
    if (!category) {
      throw new BadRequestException('Category does not exist in this store');
    }
  }
}
