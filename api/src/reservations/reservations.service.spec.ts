import { ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReservationsService } from './reservations.service';

type Tx = {
  listing: { findUnique: jest.Mock; update: jest.Mock };
  reservation: { findUnique: jest.Mock; create: jest.Mock; update: jest.Mock };
};

const future = new Date(Date.now() + 2 * 60 * 60 * 1000);
const listingRow = (reserved: number) => ({
  id: 1,
  donorId: 10,
  description: 'Bread',
  totalPortions: 5,
  reservedPortions: reserved,
  pickupStart: new Date(Date.now() + 60 * 60 * 1000),
  pickupEnd: future,
});

describe('ReservationsService', () => {
  let tx: Tx;
  let service: ReservationsService;

  beforeEach(() => {
    tx = {
      listing: {
        findUnique: jest.fn().mockResolvedValue(listingRow(0)),
        update: jest.fn().mockResolvedValue({}),
      },
      reservation: {
        findUnique: jest.fn(),
        create: jest.fn((args) => Promise.resolve({ id: 42, ...args.data })),
        update: jest.fn((args) => Promise.resolve({ id: args.where.id, ...args.data })),
      },
    };
    const prisma = { $transaction: jest.fn((fn: (t: Tx) => unknown) => fn(tx)) } as unknown as PrismaService;
    service = new ReservationsService(prisma);
  });

  describe('reserve', () => {
    it('updates the listing count and creates an active reservation', async () => {
      const result = await service.reserve(1, 7, { portions: 2 });
      expect(tx.listing.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { reservedPortions: 2 } });
      expect(result).toMatchObject({ id: 42, status: 'ACTIVE', portions: 2, residentId: 7 });
    });

    it('refuses to oversell with a 409, and writes nothing', async () => {
      tx.listing.findUnique.mockResolvedValue(listingRow(4));
      await expect(service.reserve(1, 7, { portions: 3 })).rejects.toThrow(ConflictException);
      expect(tx.listing.update).not.toHaveBeenCalled();
      expect(tx.reservation.create).not.toHaveBeenCalled();
    });

    it('refuses a reservation after the pickup window has closed', async () => {
      tx.listing.findUnique.mockResolvedValue({ ...listingRow(0), pickupEnd: new Date(Date.now() - 1000) });
      await expect(service.reserve(1, 7, { portions: 1 })).rejects.toThrow(BadRequestException);
    });
  });

  describe('cancel', () => {
    it('returns portions to the pool and marks the reservation cancelled', async () => {
      tx.reservation.findUnique.mockResolvedValue({
        id: 42,
        listingId: 1,
        residentId: 7,
        portions: 2,
        status: 'ACTIVE',
        listing: listingRow(2),
      });
      await service.cancel(42, 7);
      expect(tx.listing.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { reservedPortions: 0 } });
      expect(tx.reservation.update).toHaveBeenCalledWith({ where: { id: 42 }, data: { status: 'CANCELLED' } });
    });

    it('lets only the owner cancel a reservation', async () => {
      tx.reservation.findUnique.mockResolvedValue({
        id: 42,
        listingId: 1,
        residentId: 7,
        portions: 2,
        status: 'ACTIVE',
        listing: listingRow(2),
      });
      await expect(service.cancel(42, 8)).rejects.toThrow(ForbiddenException);
      expect(tx.listing.update).not.toHaveBeenCalled();
    });
  });
});
