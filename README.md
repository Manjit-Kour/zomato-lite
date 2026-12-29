# Zomato Lite

A small restaurant review app built around 50 kitchens, interactive menus and receipt-style reviews.

- **Frontend:** Next.js 15 App Router, TypeScript, Tailwind CSS
- **Backend:** Next.js route handlers with raw SQL via `@neondatabase/serverless`
- **Database:** Neon Postgres (`restaurants`, `dishes`, `reviews`)

## Screens

- `/` — interactive dashboard listing all 50 restaurants, with search by restaurant or dish, cuisine filters, ratings and veg/non-veg counts
- `/restaurant/[id]` — menu separated into vegetarian and non-vegetarian sections with green/red packet marks, filter control, and reviews styled as printed bills
- `/review/[id]` — receipt-style review form with star picker and comment

## APIs

- `POST /api/reviews` — validates the rating, comment, and restaurant, then inserts one review row
- `GET /api/restaurants/[id]` — returns the restaurant, menu grouped as `menu.veg` and `menu.nonVeg`, computed `averageRating` via `AVG(rating)`, `totalReviews` via `COUNT(*)`, the latest review, and the remaining reviews newest first

## Local setup

```bash
npm install
# Add DATABASE_URL to .env.local
npm run db:setup
npm run dev
```

Open http://localhost:3000 in development, or the live dashboard at https://zomato-lite-nu-three.vercel.app/.

`db/restaurants.json` contains the 50 restaurant menus from the source document. `npm run db:setup` rebuilds the schema and seeds 50 restaurants, 300 dishes and 150 sample reviews.

Averages are never stored. Review ratings are facts; the average is computed when the page asks for it.
