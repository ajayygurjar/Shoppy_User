import type { User } from '../../generated/prisma/client.js';

// the user shape we pass around and send to the client (no password hash)
export type AuthUser = Pick<User, 'id' | 'storeId' | 'email' | 'name' | 'role'>;

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
  }
}
