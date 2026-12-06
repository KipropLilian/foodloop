import { availablePortions, cancelReservation, createListing, reservePortions } from './listings';
import { DomainError, type Listing } from './types';

const now = new Date('2026-12-05T10:00:00Z');
const pickupStart = new Date('2026-12-05T17:00:00Z');
const pickupEnd = new Date('2026-12-05T19:00:00Z');

function makeListing(overrides: Partial<Listing> = {}): Listing {
  return {
    id: 1,
    donorId: 10,
    description: 'End-of-day bread',
    totalPortions: 10,
    reservedPortions: 0,
    pickupStart,
    pickupEnd,
    ...overrides,
  };
}

describe('createListing', () => {
  it('creates a listing with nothing reserved yet', () => {
    const draft = createListing({ donorId: 1, description: '  Bread  ', totalPortions: 5, pickupStart, pickupEnd }, now);
    expect(draft.reservedPortions).toBe(0);
    expect(draft.description).toBe('Bread');
    expect(availablePortions(draft)).toBe(5);
  });

  it('rejects a pickup window that ends before it starts', () => {
    expect(() =>
      createListing({ donorId: 1, description: 'Bread', totalPortions: 5, pickupStart: pickupEnd, pickupEnd: pickupStart }, now),
    ).toThrow(DomainError);
  });

  it('rejects a fractional portion count', () => {
    expect(() =>
      createListing({ donorId: 1, description: 'Bread', totalPortions: 2.5, pickupStart, pickupEnd }, now),
    ).toThrow(DomainError);
  });

  it('rejects a listing whose pickup window has already ended', () => {
    const later = new Date('2026-12-05T20:00:00Z');
    expect(() =>
      createListing({ donorId: 1, description: 'Bread', totalPortions: 5, pickupStart, pickupEnd }, later),
    ).toThrow(/already ended/);
  });
});

describe('reservePortions', () => {
  it('increases the reserved count and creates an active reservation', () => {
    const result = reservePortions(makeListing(), { residentId: 7, portions: 3 }, now);
    expect(result.reservedPortions).toBe(3);
    expect(result.reservation.status).toBe('ACTIVE');
    expect(result.reservation.residentId).toBe(7);
  });

  it('refuses to oversell, with a conflict error', () => {
    try {
      reservePortions(makeListing({ reservedPortions: 8 }), { residentId: 7, portions: 3 }, now);
      throw new Error('expected an error');
    } catch (err) {
      expect(err).toBeInstanceOf(DomainError);
      expect((err as DomainError).kind).toBe('conflict');
      expect((err as DomainError).message).toMatch(/Only 2 portion\(s\) are left/);
    }
  });

  it('refuses reservations after the pickup window has closed', () => {
    const later = new Date('2026-12-05T20:00:00Z');
    expect(() => reservePortions(makeListing(), { residentId: 7, portions: 1 }, later)).toThrow(/pickup window has closed/);
  });

  it('refuses a request for zero portions', () => {
    expect(() => reservePortions(makeListing(), { residentId: 7, portions: 0 }, now)).toThrow(DomainError);
  });
});

describe('cancelReservation', () => {
  it('returns the reserved portions to the pool', () => {
    const result = cancelReservation(
      { reservedPortions: 4, pickupEnd },
      { status: 'ACTIVE', portions: 4 },
      now,
    );
    expect(result.reservedPortions).toBe(0);
    expect(result.status).toBe('CANCELLED');
  });

  it('cannot cancel a reservation that is already cancelled', () => {
    expect(() => cancelReservation({ reservedPortions: 0, pickupEnd }, { status: 'CANCELLED', portions: 2 }, now)).toThrow(
      /Only an active reservation/,
    );
  });

  it('cannot cancel after the pickup window has closed', () => {
    const later = new Date('2026-12-05T20:00:00Z');
    expect(() => cancelReservation({ reservedPortions: 2, pickupEnd }, { status: 'ACTIVE', portions: 2 }, later)).toThrow(
      /can no longer be cancelled/,
    );
  });
});
