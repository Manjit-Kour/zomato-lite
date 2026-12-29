# Zomato Lite

[Browse the Ludhiana restaurant directory](https://zomato-lite-nu-three.vercel.app/)

The Next.js App Router site uses TypeScript, Tailwind and Neon Postgres. Guests and signed-in diners can write restaurant and dish reviews. Only signed-in diners can save restaurants or personalise suggestions.

## Development

Use Node.js 22.22 or later. Install with `npm ci` and add `DATABASE_URL` to `.env.local`. Use a separate development database.

- Run `npm run db:setup` only on an **empty database**. It creates tables, adds the 50 menus from `db/restaurants.json` and generates sample guest reviews. It stops if the tables already exist.
- Run `npm run dev` and open [localhost:3000](http://localhost:3000).
- Run `npm test` for the discovery and pricing tests, then `npm run build` for a production build.

## Data and navigation

The dashboard stores search, cuisine, diet, budget, sort and saved view in the URL. The cost for two is twice the median price of the mains. The estimate is omitted if there are no classified mains or a main has no price. A signature dish requires the flag on an existing menu item.

Restaurant ratings and category averages come from visit reviews with a null `dish_id`. Each dish score includes only reviews matching both the restaurant and dish. Skipped category ratings remain null. The first response includes the newest receipt and up to ten older ones. The next request uses the last receipt ID as a cursor.

Recommendations use two distinct saved or highly rated restaurants in the same cuisine. A diner’s latest overall rating of four or five counts as highly rated. With less history the list falls back to top-rated restaurants. The suggestions setting and saved list belong to the signed-in account.

## Routes

- `GET /api/restaurants/[id]` returns the menu, rating summaries, signature, estimated cost and first visit receipts.
- `GET /api/reviews?restaurantId=1` accepts optional `dishId` and `before` parameters.
- `POST /api/reviews` accepts `restaurantId`, `rating` and `comment` with optional `dishId`, visit `scores` and a unique `clientToken` reused for retries.
- `GET /api/preferences` reads the session owner’s saved list, highly rated restaurants and suggestions setting. `PUT /api/preferences` accepts either `{ restaurantId, saved }` or `{ enabled }`.
- The signup, login and logout endpoints are under `/api/auth`. Session cookies are HTTP-only.

Production already contains the extended schema. Deploy the app to the existing Vercel project with its existing database configuration. Do not run the development seed on production.
