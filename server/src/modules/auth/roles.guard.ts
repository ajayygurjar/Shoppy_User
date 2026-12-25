import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Role } from '../../generated/prisma/client.js';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!allowedRoles) {
      return true;
    }

    const user = context.switchToHttp().getRequest<Request>().user;
    if (!user) {
      throw new ForbiddenException('You are not allowed to do this');
    }
    // a super admin can do everything a store admin can, in any store
    if (user.role === 'SUPER_ADMIN' || allowedRoles.includes(user.role)) {
      return true;
    }
    throw new ForbiddenException('You are not allowed to do this');
  }
}
