import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { runSerializable } from '../prisma/transactions';
import { callDomain } from '../common/domain-http';
import { cancelReservation, reservePortions } from '../domain/listings';
import { CreateReservationDto } from './dto/create-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(private readonly prisma: PrismaService) {}

  // Runs in a SERIALIZABLE transaction: two residents can't both claim the last portion.
  // If they collide, runSerializable returns 409 and the client can retry.
  reserve(listingId: number, residentId: number, dto: CreateReservationDto) {
    return runSerializable(this.prisma, async (tx) => {
      const listing = await tx.listing.findUnique({ where: { id: listingId } });
      if (!listing) throw new NotFoundException(`Listing ${listingId} not found`);

      const result = callDomain(() =>
        reservePortions(listing, { residentId, portions: dto.portions }, new Date()),
      );

      await tx.listing.update({
        where: { id: listingId },
        data: { reservedPortions: result.reservedPortions },
      });
      return tx.reservation.create({ data: result.reservation });
    });
  }

  findMine(residentId: number) {
    return this.prisma.reservation.findMany({
      where: { residentId },
      include: { listing: { select: { id: true, description: true, pickupStart: true, pickupEnd: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Only the resident who made a reservation can cancel it.
  cancel(reservationId: number, residentId: number) {
    return runSerializable(this.prisma, async (tx) => {
      const reservation = await tx.reservation.findUnique({
        where: { id: reservationId },
        include: { listing: true },
      });
      if (!reservation) throw new NotFoundException(`Reservation ${reservationId} not found`);
      if (reservation.residentId !== residentId) {
        throw new ForbiddenException('You can only cancel your own reservations');
      }

      const result = callDomain(() =>
        cancelReservation(reservation.listing, reservation, new Date()),
      );

      await tx.listing.update({
        where: { id: reservation.listingId },
        data: { reservedPortions: result.reservedPortions },
      });
      return tx.reservation.update({
        where: { id: reservationId },
        data: { status: result.status },
      });
    });
  }
}
