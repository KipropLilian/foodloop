import { DomainError, type Listing, type NewListingInput, type Reservation, type ReservationStatus } from './types';

// Pure business rules. Each function takes the current time as a parameter and returns new values
// instead of changing its inputs, so every rule can be tested without a database.

export type ListingDraft = Omit<Listing, 'id'>;
export type ReservationDraft = Omit<Reservation, 'id'>;

export function availablePortions(listing: Pick<Listing, 'totalPortions' | 'reservedPortions'>): number {
  return listing.totalPortions - listing.reservedPortions;
}

export function createListing(input: NewListingInput, now: Date): ListingDraft {
  if (!input.description.trim()) {
    throw new DomainError('A listing needs a description.');
  }
  if (!Number.isInteger(input.totalPortions) || input.totalPortions < 1) {
    throw new DomainError('A listing must offer at least one whole portion.');
  }
  if (input.pickupEnd <= input.pickupStart) {
    throw new DomainError('The pickup window must end after it starts.');
  }
  if (input.pickupEnd <= now) {
    throw new DomainError('The pickup window has already ended.');
  }
  return {
    donorId: input.donorId,
    description: input.description.trim(),
    totalPortions: input.totalPortions,
    reservedPortions: 0,
    pickupStart: input.pickupStart,
    pickupEnd: input.pickupEnd,
  };
}

export function reservePortions(
  listing: Pick<Listing, 'id' | 'totalPortions' | 'reservedPortions' | 'pickupEnd'>,
  request: { residentId: number; portions: number },
  now: Date,
): { reservedPortions: number; reservation: ReservationDraft } {
  if (!Number.isInteger(request.portions) || request.portions < 1) {
    throw new DomainError('You must reserve at least one whole portion.');
  }
  if (now >= listing.pickupEnd) {
    throw new DomainError('This pickup window has closed.', 'closed');
  }
  const left = availablePortions(listing);
  if (request.portions > left) {
    throw new DomainError(`Only ${left} portion(s) are left, so ${request.portions} cannot be reserved.`, 'conflict');
  }
  return {
    reservedPortions: listing.reservedPortions + request.portions,
    reservation: {
      listingId: listing.id,
      residentId: request.residentId,
      portions: request.portions,
      status: 'ACTIVE',
      createdAt: now,
    },
  };
}

export function cancelReservation(
  listing: Pick<Listing, 'reservedPortions' | 'pickupEnd'>,
  reservation: Pick<Reservation, 'status' | 'portions'>,
  now: Date,
): { reservedPortions: number; status: ReservationStatus } {
  if (reservation.status !== 'ACTIVE') {
    throw new DomainError('Only an active reservation can be cancelled.');
  }
  if (now >= listing.pickupEnd) {
    throw new DomainError('The pickup window has closed, so this reservation can no longer be cancelled.', 'closed');
  }
  return {
    reservedPortions: listing.reservedPortions - reservation.portions,
    status: 'CANCELLED',
  };
}
