import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ListingsModule } from './listings/listings.module';
import { ReservationsModule } from './reservations/reservations.module';
import { ImpactModule } from './impact/impact.module';

@Module({
  imports: [
    PrismaModule,
    // Defined here; applied only to routes that opt in with ThrottlerGuard (the login route).
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 100 }]),
    AuthModule,
    ListingsModule,
    ReservationsModule,
    ImpactModule,
  ],
})
export class AppModule {}
