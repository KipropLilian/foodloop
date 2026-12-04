export interface Listing {
  readonly id: string;
  readonly donorId: string;
  readonly description: string;
  readonly totalPortions: number;
  readonly reservedPortions: number;
  readonly pickupStart: Date;
  readonly pickupEnd: Date;
}

export type ReservationStatus = 'active' | 'cancelled';

export interface Reservation {
  readonly id: string;
  readonly listingId: string;
  readonly residentId: string;
  readonly portions: number;
  readonly status: ReservationStatus;
  readonly createdAt: Date;
}

export interface NewListingInput {
  id: string;
  donorId: string;
  description: string;
  totalPortions: number;
  pickupStart: Date;
  pickupEnd: Date;
}

// Thrown for any rule the domain refuses. The message is safe to show to users.
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}
