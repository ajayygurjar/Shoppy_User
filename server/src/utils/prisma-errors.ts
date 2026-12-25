import { Prisma } from '../generated/prisma/client.js';

function hasCode(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

// a unique column already has this value
export function isDuplicateError(error: unknown): boolean {
  return hasCode(error, 'P2002');
}

// another row still points at the row we tried to delete
export function isStillInUseError(error: unknown): boolean {
  return hasCode(error, 'P2003');
}
