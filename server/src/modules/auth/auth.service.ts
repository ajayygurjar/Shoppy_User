import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { AuthUser } from '../users/user.types.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(storeId: string, dto: RegisterDto): Promise<AuthUser> {
    const email = dto.email.toLowerCase();
    const passwordHash = await this.passwordHasher.hash(dto.password);
    return this.users.create(storeId, email, passwordHash, dto.name);
  }

  async login(storeId: string, dto: LoginDto): Promise<AuthUser> {
    const found = await this.users.findWithPassword(
      storeId,
      dto.email.toLowerCase(),
    );

    // verify even when the user does not exist, so a wrong email and a
    // wrong password take the same time and give the same answer
    const isValid = await this.passwordHasher.verify(
      dto.password,
      found?.passwordHash,
    );
    if (!found || !isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      id: found.id,
      storeId: found.storeId,
      email: found.email,
      name: found.name,
      role: found.role,
    };
  }
}
