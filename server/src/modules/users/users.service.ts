import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AuthUser } from './user.types.js';

const safeFields = {
  id: true,
  storeId: true,
  email: true,
  name: true,
  role: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({ where: { id }, select: safeFields });
  }

  // only used for login, this is the one place the password hash is read
  findWithPassword(storeId: string, email: string) {
    return this.prisma.user.findUnique({
      where: { storeId_email: { storeId, email } },
    });
  }

  async create(
    storeId: string,
    email: string,
    passwordHash: string,
    name?: string,
  ): Promise<AuthUser> {
    try {
      return await this.prisma.user.create({
        data: { storeId, email, passwordHash, name },
        select: safeFields,
      });
    } catch (error) {
      const isDuplicate =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002';
      if (isDuplicate) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }
}
