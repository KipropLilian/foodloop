import { BadRequestException, ConflictException } from '@nestjs/common';
import { DomainError } from '../domain/types';

// Runs a domain rule and turns its DomainError into the matching HTTP error.
// 'conflict' becomes 409 (the listing is full); everything else becomes 400.
export function callDomain<T>(fn: () => T): T {
  try {
    return fn();
  } catch (err) {
    if (err instanceof DomainError) {
      throw err.kind === 'conflict' ? new ConflictException(err.message) : new BadRequestException(err.message);
    }
    throw err;
  }
}
