import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { availablePortions, cancelReservation, createListing, reservePortions } from './listings.ts';
import { DomainError, type Listing } from './types.ts';
import { estimateImpact } from './impact.ts';

const now = new Date('2026-12-05T10:00:00Z');
const pickupStart = new Date('2026-12-05T17:00:00Z');
const pickupEnd = new Date('2026-12-05T19:00:00Z');

function makeListing(overrides: Partial<Listing> = {}): Listing {
  return {
    id: 'listing-1',
    donorId: 'bakery-1',
    description: 'End-of-day bread',
    totalPortions: 10,
    reservedPortions: 0,
    pickupStart,
    pickupEnd,
    ...overrides,
  };
}

describe('createListing', () => {
  test('creates a listing with no portions reserved', () => {
    const listing = createListing(
      { id: 'l1', donorId: 'd1', description: '  Bread  ', totalPortions: 5, pickupStart, pickupEnd },
      now,
    );
    assert.equal(listing.reservedPortions, 0);
    assert.equal(listing.description, 'Bread');
    assert.equal(availablePortions(listing), 5);
  });

  test('rejects a pickup window that ends before it starts', () => {
    assert.throws(
      () =>
        createListing(
          { id: 'l1', donorId: 'd1', description: 'Bread', totalPortions: 5, pickupStart: pickupEnd, pickupEnd: pickupStart },
          now,
        ),
      DomainError,
    );
  });

  test('rejects a fractional portion count', () => {
    assert.throws(
      () =>
        createListing(
          { id: 'l1', donorId: 'd1', description: 'Bread', totalPortions: 2.5, pickupStart, pickupEnd },
          now,
        ),
      DomainError,
    );
  });
});

describe('reservePortions', () => {
  test('reserves portions and reduces what is available', () => {
    const { listing, reservation } = reservePortions(
      makeListing(),
      { reservationId: 'r1', residentId: 'res-1', portions: 3 },
      now,
    );
    assert.equal(listing.reservedPortions, 3);
    assert.equal(availablePortions(listing), 7);
    assert.equal(reservation.status, 'active');
  });

  test('refuses to oversell the listing', () => {
    assert.throws(
      () => reservePortions(makeListing({ reservedPortions: 8 }), { reservationId: 'r1', residentId: 'res-1', portions: 3 }, now),
      /Only 2 portion\(s\) are left/,
    );
  });

  test('refuses reservations after the pickup window has closed', () => {
    const later = new Date('2026-12-05T20:00:00Z');
    assert.throws(
      () => reservePortions(makeListing(), { reservationId: 'r1', residentId: 'res-1', portions: 1 }, later),
      /pickup window has closed/,
    );
  });

  test('does not change the original listing', () => {
    const original = makeListing();
    reservePortions(original, { reservationId: 'r1', residentId: 'res-1', portions: 4 }, now);
    assert.equal(original.reservedPortions, 0);
  });
});

describe('cancelReservation', () => {
  test('releases the reserved portions back to the listing', () => {
    const start = reservePortions(makeListing(), { reservationId: 'r1', residentId: 'res-1', portions: 4 }, now);
    const { listing, reservation } = cancelReservation(start.listing, start.reservation, now);
    assert.equal(availablePortions(listing), 10);
    assert.equal(reservation.status, 'cancelled');
  });

  test('cannot cancel the same reservation twice', () => {
    const start = reservePortions(makeListing(), { reservationId: 'r1', residentId: 'res-1', portions: 2 }, now);
    const first = cancelReservation(start.listing, start.reservation, now);
    assert.throws(() => cancelReservation(first.listing, first.reservation, now), DomainError);
  });

  test('cannot cancel after the pickup window has closed', () => {
    const start = reservePortions(makeListing(), { reservationId: 'r1', residentId: 'res-1', portions: 2 }, now);
    const later = new Date('2026-12-05T20:00:00Z');
    assert.throws(() => cancelReservation(start.listing, start.reservation, later), DomainError);
  });
});

describe('estimateImpact', () => {
  test('estimates kilograms rescued from collected portions', () => {
    assert.deepEqual(estimateImpact(10), { portions: 10, estimatedKgRescued: 4 });
  });

  test('returns zero impact when nothing was collected', () => {
    assert.deepEqual(estimateImpact(0), { portions: 0, estimatedKgRescued: 0 });
  });

  test('uses a supplied kg-per-portion figure', () => {
    assert.equal(estimateImpact(5, 0.5).estimatedKgRescued, 2.5);
  });
});
