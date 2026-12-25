import type { Store } from '../generated/prisma/client.js';
import type { AuthUser } from '../modules/users/user.types.js';

declare global {
  namespace Express {
    interface Request {
      store: Store;
      // set by the authentication guard, null on public routes
      user?: AuthUser | null;
    }
  }
}
