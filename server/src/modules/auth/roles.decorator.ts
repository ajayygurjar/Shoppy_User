import { SetMetadata } from '@nestjs/common';
import type { Role } from '../../generated/prisma/client.js';

export const ROLES_KEY = 'roles';

// usage: @Roles('STORE_ADMIN') on a controller or a route
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
