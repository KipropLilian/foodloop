# Deployment

The API runs on **Render** and the web app runs on **Vercel**. Both use a **Neon** PostgreSQL database.

## 1. Database (Neon)

1. Create a project at neon.tech and copy the **direct** connection string.
2. Use it as `DATABASE_URL` in the next step.
3. Create the first migration on your machine: `cd api && npx prisma migrate dev --name init`. Commit the generated `api/prisma/migrations` folder, since Render applies it with `migrate deploy`.

## 2. API (Render)

1. New **Web Service** from the GitHub repo. Root directory: `api`.
2. Build command: `npm install && npx prisma generate && npm run build`
3. Start command: `npx prisma migrate deploy && npm run start:prod`
4. Environment variables:
   - `DATABASE_URL`: the Neon string
   - `JWT_SECRET`: a long random value
   - `JWT_EXPIRES_IN`: `1d`
   - `CORS_ORIGIN`: the Vercel URL, for example `https://foodloop.vercel.app`
   - `NODE_VERSION`: `24`
5. Note the public URL, for example `https://foodloop-api.onrender.com`.

Why these commands: `prisma generate` must run during the build, because the Prisma Client is generated code and isn't committed. `migrate deploy` applies committed migrations safely. `migrate dev` is only for local work, since it can reset a database.

## 3. Web app (Vercel)

1. Import the repo. Root directory: `web`. Framework preset: Vite.
2. Build command: `npm run build`. Output directory: `dist`.
3. Environment variable: `VITE_API_URL` = the Render URL, with no trailing slash.
4. `web/vercel.json` rewrites all paths to `index.html`, so refreshing a deep link doesn't return 404.

## 4. Seed a demo account (optional)

Register a donor and a resident through the web app, or run the register route from Postman against the live API.

## 5. Verify

- Open the web app. The impact summary loads.
- Register a donor, post a listing for a pickup window later today.
- Register a resident, reserve 2 portions, then try to reserve more than remain. You should see the conflict message.
- Cancel the reservation and confirm the portions return.
- Refresh the browser on a logged-in page. It should stay on the page.

## Problems encountered and fixed

- Registration failed with "Cannot POST //auth/register". The cause was a trailing slash in VITE_API_URL, which the web app appended to. Fixed by stripping trailing slashes in web/src/api.ts, then redeploying.
- The API was not reachable from the web app until the Render build used Root Directory "api" and the correct build and start commands.
- The first request after a quiet period took 30 to 60 seconds, because Render's free plan sleeps. Noted as a limitation.
- End-to-end tests timed out in the beforeAll hook on the hosted database. Fixed by setting testTimeout to 60000 in test/jest-e2e.json.
- The Vercel build failed after removing components that were still imported. Fixed by removing the stale imports before redeploying.
