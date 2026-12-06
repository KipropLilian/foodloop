import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import type { AuthedRequest } from '../auth/authed-request';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { ReservationsService } from './reservations.service';

@Controller()
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  // Resident: reserve portions from a listing.
  @Post('listings/:listingId/reservations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RESIDENT)
  reserve(
    @Param('listingId', ParseIntPipe) listingId: number,
    @Req() req: AuthedRequest,
    @Body() dto: CreateReservationDto,
  ) {
    return this.reservationsService.reserve(listingId, req.user.userId, dto);
  }

  // Resident: see your reservations.
  @Get('reservations/mine')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RESIDENT)
  findMine(@Req() req: AuthedRequest) {
    return this.reservationsService.findMine(req.user.userId);
  }

  // Resident: cancel one of your reservations before the pickup window closes.
  @Patch('reservations/:id/cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RESIDENT)
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: AuthedRequest) {
    return this.reservationsService.cancel(id, req.user.userId);
  }
}
