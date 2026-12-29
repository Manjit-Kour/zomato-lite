export const categories = {
  food: "Food",
  service: "Service",
  ambience: "Ambience",
  cleanliness: "Cleanliness",
  value: "Value for money",
} as const;
export type Category = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as Category[];
export type Scores = Partial<Record<Category, number>>;
export type Rating = { averageRating: number | null; totalReviews: number };
export type Dish = {
  id: number;
  name: string;
  isVeg: boolean;
  price: number | null;
  isMain: boolean;
  isSignature: boolean;
};
export type MenuDish = Dish & Rating;
export type RestaurantMenu = { veg: MenuDish[]; nonVeg: MenuDish[] };
export type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string | null;
  scores: Scores;
};
type Kitchen = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  neighborhood: string | null;
  description: string;
  costForTwo: number | null;
  signature: Dish | null;
} & Rating;
export type RestaurantResponse = Kitchen & {
  menu: RestaurantMenu;
  latestReview: Review | null;
  reviews: Review[];
  categories: Record<Category, Rating>;
};
export type RestaurantListItem = Kitchen & {
  dishes: Dish[];
  vegCount: number;
  nonVegCount: number;
};
export type AuthUser = { id: number; name: string; email: string };
export type Preferences = {
  saved: number[];
  highlyRated: number[];
  enabled: boolean;
};
