// End-to-end tests. They need a migrated database: set DATABASE_URL in api/.env, then run
// `npx prisma migrate dev` before `npm run test:e2e`.
process.env.JWT_SECRET ??= 'e2e-test-secret';

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('FoodLoop API (e2e)', () => {
  let app: INestApplication<App>;
  const stamp = Date.now();
  let donorToken: string;
  let residentToken: string;
  let listingId: number;

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();

    const donor = await http()
      .post('/auth/register')
      .send({ email: `donor-${stamp}@example.com`, name: 'E2E Bakery', password: 'password123', role: 'DONOR' })
      .expect(201);
    donorToken = donor.body.accessToken;

    const resident = await http()
      .post('/auth/register')
      .send({ email: `resident-${stamp}@example.com`, name: 'E2E Resident', password: 'password123' })
      .expect(201);
    residentToken = resident.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects posting a listing without a token (401)', () => {
    return http().post('/listings').send({}).expect(401);
  });

  it('rejects posting a listing from a resident account (403)', () => {
    return http()
      .post('/listings')
      .set('Authorization', `Bearer ${residentToken}`)
      .send({
        description: 'Bread',
        totalPortions: 5,
        pickupStart: '2030-06-01T17:00:00.000Z',
        pickupEnd: '2030-06-01T19:00:00.000Z',
      })
      .expect(403);
  });

  it('lets a donor post a listing, which then appears publicly', async () => {
    const res = await http()
      .post('/listings')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        description: 'E2E bread',
        totalPortions: 5,
        pickupStart: '2030-06-01T17:00:00.000Z',
        pickupEnd: '2030-06-01T19:00:00.000Z',
      })
      .expect(201);
    listingId = res.body.id;

    const open = await http().get('/listings').expect(200);
    expect(open.body.some((l: { id: number }) => l.id === listingId)).toBe(true);
  });

  it('reserves portions for a resident', () => {
    return http()
      .post(`/listings/${listingId}/reservations`)
      .set('Authorization', `Bearer ${residentToken}`)
      .send({ portions: 3 })
      .expect(201);
  });

  it('refuses to oversell the listing (409)', () => {
    return http()
      .post(`/listings/${listingId}/reservations`)
      .set('Authorization', `Bearer ${residentToken}`)
      .send({ portions: 3 })
      .expect(409);
  });

  it('does not let a donor reserve (403)', () => {
    return http()
      .post(`/listings/${listingId}/reservations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ portions: 1 })
      .expect(403);
  });
});
