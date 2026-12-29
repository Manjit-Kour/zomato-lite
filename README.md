# Zomato Lite

A small restaurant review app built to show where logic lives in a real product: two screens, two APIs, two database tables, and one live URL.

- **Frontend:** Next.js 15 App Router, TypeScript, Tailwind CSS
- **Backend:** Next.js route handlers with raw SQL via `@neondatabase/serverless`
- **Database:** Neon Postgres (`restaurants`, `reviews`)

## Screens

- `/review/1` — write a review with a 1–5 star picker and a comment
- `/restaurant/1` — restaurant page with the computed average, latest review, and earlier reviews

## APIs

- `POST /api/reviews` — validates the rating, comment, and restaurant, then inserts one review row
- `GET /api/restaurants/[id]` — returns the restaurant, computed `averageRating` via `AVG(rating)`, `totalReviews` via `COUNT(*)`, the latest review, and the remaining reviews newest first

## Local setup

```bash
npm install
# Add DATABASE_URL to .env.local
npm run db:setup
npm run dev
```

Open https://zomato-lite-nu-three.vercel.app/restaurant/1.

Averages are never stored. Review ratings are facts; the average is computed when the page asks for it.
