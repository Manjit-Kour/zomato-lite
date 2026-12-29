import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(file) {
  try {
    const contents = readFileSync(path.join(root, file), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // Missing optional env file is fine.
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is missing. Add it to .env.local and try again.");
  process.exit(1);
}

const sql = neon(connectionString);
const restaurants = JSON.parse(
  readFileSync(path.join(root, "db", "restaurants.json"), "utf8"),
);

function statementsFrom(file) {
  const raw = readFileSync(path.join(root, "db", file), "utf8");
  const withoutComments = raw.replace(/--.*$/gm, "");
  return withoutComments
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function lowerFirst(value) {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function reviewsFor(restaurant, index) {
  const latestRating = index % 5 === 0 ? 4 : 5;
  const middleRating = index % 3 === 0 ? 5 : 4;
  const oldestRating = index % 4 === 0 ? 3 : 4;

  const latestDay = 1 + (index % 4);
  const middleDay = latestDay + 3 + (index % 3);
  const oldestDay = middleDay + 3 + (index % 2);

  const latestComment =
    latestRating === 5
      ? `The ${lowerFirst(restaurant.veg[0])} was the highlight of the meal. ${restaurant.nonVeg[0]} was rich and properly spiced.`
      : `Really enjoyed the ${lowerFirst(restaurant.veg[0])}. The ${lowerFirst(restaurant.nonVeg[0])} was good, though the wait was a little long.`;

  const middleComment =
    middleRating === 5
      ? `Ordered ${lowerFirst(restaurant.veg[1])} and ${lowerFirst(restaurant.veg[2])} for the table. Fresh, generous portions and quick service.`
      : `Solid ${lowerFirst(restaurant.veg[1])} and ${lowerFirst(restaurant.veg[2])}. Comfortable spot for a casual dinner.`;

  const oldestComment =
    oldestRating === 3
      ? `The ${lowerFirst(restaurant.veg[2])} was lovely, but the ${lowerFirst(restaurant.nonVeg[1])} needed a little more seasoning.`
      : `Tried the ${lowerFirst(restaurant.nonVeg[1])} and ${lowerFirst(restaurant.veg[3])}. Good flavours and a relaxed evening.`;

  const now = Date.now();
  const hoursOffset = (index % 7) * 60 * 60 * 1000;

  return [
    {
      rating: latestRating,
      comment: latestComment,
      createdAt: new Date(now - latestDay * 86400000 - hoursOffset),
    },
    {
      rating: middleRating,
      comment: middleComment,
      createdAt: new Date(now - middleDay * 86400000 - hoursOffset),
    },
    {
      rating: oldestRating,
      comment: oldestComment,
      createdAt: new Date(now - oldestDay * 86400000 - hoursOffset),
    },
  ];
}

async function main() {
  console.log("Applying db/schema.sql ...");
  for (const statement of statementsFrom("schema.sql")) {
    await sql.query(statement);
  }

  console.log("Seeding 50 restaurants, dishes and reviews ...");

  let dishCount = 0;
  let reviewCount = 0;

  for (const [index, restaurant] of restaurants.entries()) {
    const insertedRestaurant = await sql.query(
      `INSERT INTO restaurants (name, cuisine, area, neighborhood, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        restaurant.name,
        restaurant.cuisine,
        restaurant.area,
        restaurant.neighborhood,
        restaurant.description,
      ],
    );
    const restaurantId = insertedRestaurant[0].id;

    const dishes = [...restaurant.veg, ...restaurant.nonVeg];
    for (const [index, name] of dishes.entries()) {
      await sql.query(
        `INSERT INTO dishes (restaurant_id, name, is_veg, position, price, is_main, is_signature)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          restaurantId,
          name,
          index < restaurant.veg.length,
          index + 1,
          restaurant.prices[name] ?? null,
          restaurant.mains.includes(name),
          name === restaurant.signature,
        ],
      );
      dishCount += 1;
    }

    for (const review of reviewsFor(restaurant, index)) {
      await sql.query(
        `INSERT INTO reviews (restaurant_id, rating, comment, created_at)
         VALUES ($1, $2, $3, $4)`,
        [restaurantId, review.rating, review.comment, review.createdAt],
      );
      reviewCount += 1;
    }
  }

  const [{ restaurants: restaurantTotal }] = await sql.query(
    "SELECT COUNT(*)::int AS restaurants FROM restaurants",
  );
  const [{ dishes: dishTotal }] = await sql.query(
    "SELECT COUNT(*)::int AS dishes FROM dishes",
  );
  const [{ reviews: reviewTotal }] = await sql.query(
    "SELECT COUNT(*)::int AS reviews FROM reviews",
  );

  console.log(
    `Seeded ${restaurantTotal} restaurants, ${dishTotal} dishes and ${reviewTotal} reviews.`,
  );
  console.log(
    `Inserted ${dishCount} dishes and ${reviewCount} reviews in this run.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
