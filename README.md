# FoodLoop

FoodLoop connects food businesses with surplus food to nearby residents who will eat it. Businesses post a listing with a pickup window, residents reserve portions, and the system makes sure no one is promised food that doesn't exist.

**SDGs:** 2 (Zero Hunger) and 12 (Responsible Consumption and Production).

See [PITCH.md](./PITCH.md) for the problem, scope, users, and roadmap.

## Status

Working now:
- Listing creation with validation (whole portions, pickup window must be valid and not already ended)
- Reservations that cannot oversell a listing
- Cancellations that return portions to the pool, allowed until the pickup window closes
- Impact estimate from collected portions (kg per portion is a stated assumption)
- 13 unit tests covering the rules above

Not built yet: database, HTTP API, user accounts, web or mobile interface, deployment. See the roadmap in PITCH.md.

## Tech stack

- TypeScript, run directly by Node 22.18+ (type stripping, no build step)
- Node's built-in test runner (`node:test`), no test framework dependency
- Planned: NestJS + Prisma + PostgreSQL for the API, React + Vite for the web app

## Setup

Requires Node 22.18 or newer.

```bash
npm install
npm test          # runs the unit tests
npm run typecheck # checks types without emitting files
```

## Project layout

```
src/domain/types.ts          Listing, Reservation, and the DomainError type
src/domain/listings.ts       Create listings, reserve portions, cancel reservations
src/domain/impact.ts         Estimate food rescued from collected portions
src/domain/listings.test.ts  Unit tests for all of the above
```

The domain functions take the current time as a parameter and never change their inputs, so every rule can be tested without a database or a clock.

## Design notes

- **No overselling:** a reservation is refused when the requested portions exceed what is left. In the database version, this check will run inside a transaction so two residents can't claim the last portion at the same time.
- **Cancellations:** allowed only while the reservation is active and the pickup window is open, so donors can plan around a known number of collections.
- **Impact:** the estimate is `portions × kg per portion`. The default of 0.4 kg is an assumption to be replaced with measured pickup data.

## Screenshots

_To be added once the web interface exists._

## Live URLs

_Not deployed yet._
