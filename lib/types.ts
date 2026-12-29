export type Dish = {
  id: number;
  name: string;
  isVeg: boolean;
};

export type RestaurantMenu = {
  veg: Dish[];
  nonVeg: Dish[];
};

export type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string | null;
};

export type RestaurantResponse = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  menu: RestaurantMenu;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

export type RestaurantListItem = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  vegCount: number;
  nonVegCount: number;
  dishes: Dish[];
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};
