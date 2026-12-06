import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { estimateImpact } from '../domain/impact';

@Injectable()
export class ImpactService {
  constructor(private readonly prisma: PrismaService) {}

  // Portions currently committed to active reservations, converted to an estimated weight.
  async summary() {
    const result = await this.prisma.reservation.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { portions: true },
    });
    return {
      ...estimateImpact(result._sum.portions ?? 0),
      note: 'Estimate based on committed portions, at an assumed weight per portion.',
    };
  }
}
