-- Fresh databases only. Stop if any application table already exists.
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  suggestions_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX sessions_user_id_idx ON sessions(user_id);
CREATE INDEX sessions_expires_at_idx ON sessions(expires_at);

CREATE TABLE restaurants (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  cuisine   TEXT NOT NULL,
  area      TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  neighborhood TEXT
);

CREATE TABLE dishes (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  is_veg        BOOLEAN NOT NULL,
  is_main       BOOLEAN NOT NULL DEFAULT FALSE,
  is_signature  BOOLEAN NOT NULL DEFAULT FALSE,
  price         INTEGER CHECK (price > 0),
  position      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE reviews (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  user_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT NOT NULL CHECK (char_length(btrim(comment)) BETWEEN 1 AND 1000),
  dish_id       INTEGER REFERENCES dishes(id) ON DELETE CASCADE,
  food_rating SMALLINT CHECK (food_rating BETWEEN 1 AND 5),
  service_rating SMALLINT CHECK (service_rating BETWEEN 1 AND 5),
  ambience_rating SMALLINT CHECK (ambience_rating BETWEEN 1 AND 5),
  cleanliness_rating SMALLINT CHECK (cleanliness_rating BETWEEN 1 AND 5),
  value_rating SMALLINT CHECK (value_rating BETWEEN 1 AND 5),
  client_token TEXT UNIQUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX reviews_restaurant_id_idx ON reviews(restaurant_id);

CREATE TABLE saved_restaurants (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_id, restaurant_id)
);

CREATE INDEX dishes_restaurant_id_idx ON dishes(restaurant_id);
CREATE UNIQUE INDEX dishes_one_signature_idx ON dishes(restaurant_id) WHERE is_signature;
CREATE INDEX reviews_dish_id_idx ON reviews(dish_id);
CREATE INDEX reviews_user_id_idx ON reviews(user_id);
CREATE INDEX saved_restaurants_restaurant_id_idx ON saved_restaurants(restaurant_id);
