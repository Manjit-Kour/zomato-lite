# Zomato Lite

A small restaurant review app built around 50 kitchens, interactive menus, receipt-style reviews and optional accounts so your name can appear on the bills you write.

- **Frontend:** Next.js 15 App Router, TypeScript, Tailwind CSS
- **Backend:** Next.js route handlers with raw SQL via `@neondatabase/serverless`
- **Database:** Neon Postgres (`users`, `sessions`, `restaurants`, `dishes`, `reviews`)
- **Auth:** email + password accounts with salted `scrypt` hashes, opaque session tokens stored as SHA-256 hashes in `sessions`, and an `HttpOnly` session cookie (`zl_session`)

## Screens

- `/` — interactive dashboard listing all 50 restaurants, with search by restaurant or dish, cuisine filters, ratings and veg/non-veg counts, plus **Log in / Sign up** in the top-right corner (or the signed-in user's name and **Log out**)
- `/restaurant/[id]` — menu separated into vegetarian and non-vegetarian sections with green/red packet marks, filter control, and reviews styled as printed bills (signed reviews show the reviewer's name)
- `/review/[id]` — receipt-style review form with star picker and comment; works as a guest or signs the bill when logged in
- `/login`, `/signup` — receipt-styled account forms with inline validation; support a safe `?next=` redirect back to the page you came from

## APIs

- `POST /api/auth/signup` — validates name, email and password (8+ characters), creates the user and session, sets the session cookie
- `POST /api/auth/login` — verifies the password against the stored hash and starts a new session
- `POST /api/auth/logout` — deletes the current session row and clears the cookie
- `POST /api/reviews` — validates the rating, comment, and restaurant, then inserts one review row; attaches the signed-in user when a valid session cookie is present, otherwise saves a guest review
- `GET /api/restaurants/[id]` — returns the restaurant, menu grouped as `menu.veg` and `menu.nonVeg`, computed `averageRating` via `AVG(rating)`, `totalReviews` via `COUNT(*)`, the latest review, and the remaining reviews newest first (each with `authorName`, or `null` for guests)

## Local setup

```bash
npm install
# Add DATABASE_URL to .env.local
npm run db:setup
npm run dev
```

Open http://localhost:3000 in development, or the live dashboard at https://zomato-lite-nu-three.vercel.app/.

`db/restaurants.json` contains the 50 restaurant menus from the source document. `npm run db:setup` **drops and rebuilds every table** (including `users` and `sessions`, so all accounts are removed) and seeds 50 restaurants, 300 dishes and 150 sample guest reviews.

Averages are never stored. Review ratings are facts; the average is computed when the page asks for it.
