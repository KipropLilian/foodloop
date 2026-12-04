import { DomainError, type Listing, type NewListingInput, type Reservation } from './types.ts';

// All functions return new objects and never mutate their inputs, so state changes are easy to test and reason about.

export function availablePortions(listing: Listing): number {
  return listing.totalPortions - listing.reservedPortions;
}

export function createListing(input: NewListingInput, now: Date): Listing {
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
    id: input.id,
    donorId: input.donorId,
    description: input.description.trim(),
    totalPortions: input.totalPortions,
    reservedPortions: 0,
    pickupStart: input.pickupStart,
    pickupEnd: input.pickupEnd,
  };
}

export function reservePortions(
  listing: Listing,
  request: { reservationId: string; residentId: string; portions: number },
  now: Date,
): { listing: Listing; reservation: Reservation } {
  if (!Number.isInteger(request.portions) || request.portions < 1) {
    throw new DomainError('You must reserve at least one whole portion.');
  }
  if (now >= listing.pickupEnd) {
    throw new DomainError('This pickup window has closed.');
  }
  if (request.portions > availablePortions(listing)) {
    throw new DomainError(
      `Only ${availablePortions(listing)} portion(s) are left, so ${request.portions} cannot be reserved.`,
    );
  }

  const reservation: Reservation = {
    id: request.reservationId,
    listingId: listing.id,
    residentId: request.residentId,
    portions: request.portions,
    status: 'active',
    createdAt: now,
  };
  return {
    listing: { ...listing, reservedPortions: listing.reservedPortions + request.portions },
    reservation,
  };
}

export function cancelReservation(
  listing: Listing,
  reservation: Reservation,
  now: Date,
): { listing: Listing; reservation: Reservation } {
  if (reservation.status !== 'active') {
    throw new DomainError('Only an active reservation can be cancelled.');
  }
  if (now >= listing.pickupEnd) {
    throw new DomainError('The pickup window has closed, so this reservation can no longer be cancelled.');
  }
  return {
    listing: { ...listing, reservedPortions: listing.reservedPortions - reservation.portions },
    reservation: { ...reservation, status: 'cancelled' },
  };
}
