import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

// Runs `fn` in a SERIALIZABLE transaction. If two requests collide, Postgres aborts one with
// P2034, which we turn into a 409 so the client can retry. Without this, two concurrent
// bookings could both pass a findFirst conflict check and both be saved.
export async function runSerializable<T>(
  prisma: PrismaService,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  try {
    return await prisma.$transaction(fn, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2034') {
      throw new ConflictException('This change conflicted with another one. Please try again.');
    }
    throw err;
  }
}
