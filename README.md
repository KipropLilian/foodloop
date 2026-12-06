# FoodLoop

FoodLoop connects food businesses that have surplus food with nearby residents who will eat it. A donor posts what's left, with a pickup window. Residents reserve portions. The system makes sure no one is promised food that doesn't exist, and cancellations return portions to the pool.
**Live web app:** https://foodloop-swart.vercel.app/ · **Live API:** https://foodloop-j93d.onrender.com

## SDG alignment

- **SDG 2, Zero Hunger.** Surplus food that would be thrown away reaches people who need it.
- **SDG 12, Responsible Consumption and Production.** Target 12.3 aims to halve global food waste at retail and consumer levels and reduce food losses along supply chains. FoodLoop diverts same-day surplus from the bin.

## Features

**Residents**
- See available food with the donor, pickup window, and portions left
- Reserve between 1 and 10 portions per listing, with the server refusing anything more than what's left
- See active reservations and cancel any of them until the pickup window closes

**Donors**
- Post a listing with a description, portion count, and pickup window
- See their listings with how many portions are reserved and how many remain

**Everyone**
- An impact summary: portions currently committed and an estimated weight rescued

## Tech stack

- **API:** NestJS 12, Prisma 6, PostgreSQL (Neon), JWT authentication, bcrypt, class-validator
- **Web app:** React, Vite, TypeScript
- **Testing:** Jest for unit tests, Jest with Supertest for end-to-end tests
- **Hosting:** Render (API), Vercel (web app)

## Design

- **Pure business rules** live in `api/src/domain/` as plain functions that take the current time as a parameter. They return new values rather than changing inputs, so each rule can be tested without a database.
- **Serializable transactions** for reservations and cancellations. Two residents reserving the last portion at the same moment can't both succeed; the loser gets a 409 and can retry.
- **Stored reserved count** on each listing, updated in the same transaction as the reservation, so the availability check is a single read.
- **Role guards** on every donor and resident route. A resident calling a donor route gets 403.

See `DEPLOYMENT.md` for deployment steps and `CONTRIBUTIONS.md` for who built what.

## Setup

Requires Node 24 (the tests rely on NestJS 12's ES module support).

### API

```bash
cd api
cp .env.example .env          # set DATABASE_URL and JWT_SECRET
npm ci
npx prisma migrate dev --name init
npm run start:dev             # http://localhost:3000
```

### Web app

```bash
cd web
cp .env.example .env          # VITE_API_URL=http://127.0.0.1:3000
npm ci
npm run dev                   # http://localhost:5173
```

### Tests

```bash
cd api
npm test                      # unit tests: domain rules and reservation service (no database needed)
npm run test:e2e              # end-to-end: auth, roles, reservations, oversell (needs a migrated database)
```

## API

| Method | Route | Who |
|---|---|---|
| POST | `/auth/register` (role: DONOR or RESIDENT) | Public |
| POST | `/auth/login` | Public, rate-limited |
| GET | `/listings` | Public |
| GET | `/listings/:id` | Public |
| GET | `/listings/mine` | Donor |
| POST | `/listings` | Donor |
| POST | `/listings/:listingId/reservations` | Resident |
| GET | `/reservations/mine` | Resident |
| PATCH | `/reservations/:id/cancel` | Resident (owner only) |
| GET | `/impact` | Public |

## Known limitations

- Donor accounts are self-selected at registration. A verification step for food businesses is planned.
- The impact figure is an estimate. The kilograms-per-portion value is an assumption, not measured data.
- Food safety is the donor's responsibility. The app doesn't check storage or handling.

## Screenshots

![Resident view](docs/screenshots/resident.png)
![Donor view](docs/screenshots/donor.png)
![Oversell error](docs/screenshots/oversell.png)
![Impact summary](docs/screenshots/impact.png)