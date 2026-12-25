import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher } from '@nestjs/authentication';
import type { Store } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { isDuplicateError } from '../../utils/prisma-errors.js';
import { toSlug } from '../../utils/slug.js';
import type { CreateStoreDto } from './dto/create-store.dto.js';

@Injectable()
export class StoresService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  // Works out which store a request is for:
  // 1. the x-store header, when the client names a store
  // 2. the web address the request came to
  // 3. the default store from the settings
  async findForRequest(slugHeader: unknown, hostname: string): Promise<Store> {
    if (typeof slugHeader === 'string') {
      return this.findBySlug(slugHeader);
    }

    const byDomain = await this.prisma.store.findUnique({
      where: { domain: hostname.toLowerCase() },
    });
    if (byDomain) {
      return byDomain;
    }

    return this.findBySlug(this.config.get<string>('DEFAULT_STORE', 'shoppy'));
  }

  findAll() {
    return this.prisma.store.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { products: true, orders: true } } },
    });
  }

  // creates the store and its first admin together
  async create(dto: CreateStoreDto) {
    const passwordHash = await this.passwordHasher.hash(dto.adminPassword);

    try {
      return await this.prisma.store.create({
        data: {
          name: dto.name,
          slug: dto.slug ?? toSlug(dto.name),
          domain: dto.domain,
          tagline: dto.tagline,
          supportEmail: dto.supportEmail,
          users: {
            create: {
              email: dto.adminEmail.toLowerCase(),
              passwordHash,
              role: 'STORE_ADMIN',
            },
          },
        },
      });
    } catch (error) {
      if (isDuplicateError(error)) {
        throw new ConflictException(
          'A store with this slug or domain already exists',
        );
      }
      throw error;
    }
  }

  private async findBySlug(slug: string): Promise<Store> {
    const store = await this.prisma.store.findUnique({ where: { slug } });
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    return store;
  }
}
