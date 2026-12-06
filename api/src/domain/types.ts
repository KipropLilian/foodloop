export interface Listing {
  readonly id: number;
  readonly donorId: number;
  readonly description: string;
  readonly totalPortions: number;
  readonly reservedPortions: number;
  readonly pickupStart: Date;
  readonly pickupEnd: Date;
}

export type ReservationStatus = 'ACTIVE' | 'CANCELLED';

export interface Reservation {
  readonly id: number;
  readonly listingId: number;
  readonly residentId: number;
  readonly portions: number;
  readonly status: ReservationStatus;
  readonly createdAt: Date;
}

export interface NewListingInput {
  donorId: number;
  description: string;
  totalPortions: number;
  pickupStart: Date;
  pickupEnd: Date;
}

// 'invalid': the request is malformed. 'closed': the pickup window has ended.
// 'conflict': the listing no longer has enough portions. Services map these to HTTP errors.
export type DomainErrorKind = 'invalid' | 'closed' | 'conflict';

export class DomainError extends Error {
  constructor(
    message: string,
    readonly kind: DomainErrorKind = 'invalid',
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
