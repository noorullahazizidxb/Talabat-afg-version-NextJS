# Talabat web

A food-ordering web app (Next.js 15, pages router): browse restaurants, order, pay cash on delivery and follow the order. A demo project, not affiliated with talabat.

## Run it

Needs Node 22 or newer.

```sh
npm ci
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:4500
```

In development the app expects the API (the separate `Talabat-Backend` project) on `http://localhost:4601/api/v1`. Use `localhost` for both, or the session cookie is not sent, and add the web address to the API's `CORS_ORIGINS`.

A production build without `NEXT_PUBLIC_API_URL` runs as a labelled demo with sample restaurants; accounts and ordering are off.

## Settings

All are optional, public, and read **at build time**.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API base URL, including `/api/v1` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Shows Google sign-in. The API needs the same value as `GOOGLE_CLIENT_ID` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shows contact links |
| `NEXT_PUBLIC_PARTNER_EMAIL` | Opens partner applications |

## Check

```sh
npm run typecheck && npm run lint && npm test && npm run build
```

## Docker

```sh
docker build --build-arg NEXT_PUBLIC_API_URL=https://api.example.com/api/v1 -t talabat-web .
docker run -p 3000:3000 talabat-web
```

## Layout

| Path | Contents |
| --- | --- |
| `src/pages` | Routes |
| `src/components` | UI, grouped by area (`cart`, `checkout`, `orders`, `account`) |
| `src/utils` | API client, schemas, price and order rules |
| `src/store` | Cart, session and area (zustand) |
| `docs` | Change plans |
