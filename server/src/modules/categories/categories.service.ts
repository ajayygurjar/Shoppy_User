import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  isDuplicateError,
  isStillInUseError,
} from '../../utils/prisma-errors.js';
import { toSlug } from '../../utils/slug.js';
import type { CreateCategoryDto } from './dto/create-category.dto.js';
import type { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(storeId: string) {
    const categories = await this.prisma.category.findMany({
      where: { storeId },
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });

    return categories.map(({ _count, ...category }) => ({
      ...category,
      productCount: _count.products,
    }));
  }

  async create(storeId: string, dto: CreateCategoryDto) {
    try {
      return await this.prisma.category.create({
        data: {
          storeId,
          name: dto.name.trim(),
          slug: toSlug(dto.name),
          imageUrl: dto.imageUrl,
        },
      });
    } catch (error) {
      if (isDuplicateError(error)) {
        throw new ConflictException('A category with this name already exists');
      }
      throw error;
    }
  }

  async update(storeId: string, id: string, dto: UpdateCategoryDto) {
    const data = {
      imageUrl: dto.imageUrl,
      name: dto.name?.trim(),
      slug: dto.name ? toSlug(dto.name) : undefined,
    };

    try {
      // storeId is part of the filter, so another store's category is never touched
      const result = await this.prisma.category.updateMany({
        where: { id, storeId },
        data,
      });
      if (result.count === 0) {
        throw new NotFoundException('Category not found');
      }
    } catch (error) {
      if (isDuplicateError(error)) {
        throw new ConflictException('A category with this name already exists');
      }
      throw error;
    }

    return this.prisma.category.findFirst({ where: { id, storeId } });
  }

  async remove(storeId: string, id: string) {
    try {
      const result = await this.prisma.category.deleteMany({
        where: { id, storeId },
      });
      if (result.count === 0) {
        throw new NotFoundException('Category not found');
      }
    } catch (error) {
      if (isStillInUseError(error)) {
        throw new ConflictException(
          'Move or delete the products in this category first',
        );
      }
      throw error;
    }
  }
}
