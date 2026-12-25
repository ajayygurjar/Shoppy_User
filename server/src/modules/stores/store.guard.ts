import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { StoresService } from './stores.service.js';

// The web address the visitor opened. Behind a proxy or load balancer the
// original address arrives in the x-forwarded-host header.
function getVisitedHost(request: Request): string {
  const forwarded = request.headers['x-forwarded-host'];
  const host = typeof forwarded === 'string' ? forwarded : request.hostname;
  // drop the port: shop.example.com:5173 -> shop.example.com
  return host.split(':')[0];
}

// Finds which store the request is for and puts it on the request.
// A logged in user can only use the store their account belongs to.
@Injectable()
export class StoreGuard implements CanActivate {
  constructor(private readonly storesService: StoresService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const store = await this.storesService.findForRequest(
      request.headers['x-store'],
      getVisitedHost(request),
    );
    request.store = store;

    const user = request.user;
    const isOtherStore = user && user.storeId !== store.id;
    if (isOtherStore && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('This account belongs to another store');
    }

    return true;
  }
}
