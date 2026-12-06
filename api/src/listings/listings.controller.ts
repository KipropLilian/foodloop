import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import type { AuthedRequest } from '../auth/authed-request';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateListingDto } from './dto/create-listing.dto';
import { ListingsService } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  // Public: browse what is still available.
  @Get()
  findOpen() {
    return this.listingsService.findOpen();
  }

  // Donor: see your own listings and what has been reserved.
  @Get('mine')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DONOR)
  findMine(@Req() req: AuthedRequest) {
    return this.listingsService.findMine(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.listingsService.findOne(id);
  }

  // Donor: post surplus food for a pickup window.
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DONOR)
  create(@Req() req: AuthedRequest, @Body() dto: CreateListingDto) {
    return this.listingsService.create(req.user.userId, dto);
  }
}
