import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { callDomain } from '../common/domain-http';
import { availablePortions, createListing } from '../domain/listings';
import { CreateListingDto } from './dto/create-listing.dto';

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  create(donorId: number, dto: CreateListingDto) {
    const draft = callDomain(() =>
      createListing(
        {
          donorId,
          description: dto.description,
          totalPortions: dto.totalPortions,
          pickupStart: new Date(dto.pickupStart),
          pickupEnd: new Date(dto.pickupEnd),
        },
        new Date(),
      ),
    );
    return this.prisma.listing.create({ data: draft });
  }

  // Public: listings whose pickup window hasn't ended, with how many portions remain.
  async findOpen() {
    const listings = await this.prisma.listing.findMany({
      where: { pickupEnd: { gt: new Date() } },
      include: { donor: { select: { id: true, name: true } } },
      orderBy: { pickupStart: 'asc' },
    });
    return listings.map((l) => ({ ...l, availablePortions: availablePortions(l) }));
  }

  // Donor: their own listings, including how many portions have been reserved.
  async findMine(donorId: number) {
    const listings = await this.prisma.listing.findMany({
      where: { donorId },
      orderBy: { pickupStart: 'desc' },
    });
    return listings.map((l) => ({ ...l, availablePortions: availablePortions(l) }));
  }

  async findOne(id: number) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: { donor: { select: { id: true, name: true } } },
    });
    if (!listing) throw new NotFoundException(`Listing ${id} not found`);
    return { ...listing, availablePortions: availablePortions(listing) };
  }
}
