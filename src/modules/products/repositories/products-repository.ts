export interface ProductRow {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PopularProduct {
  product: string;
  amount: number;
}

export interface ProductsRepository {
  findManyByRestaurantId(restaurantId: string): Promise<ProductRow[]>;
  findPopularByRestaurantId(restaurantId: string): Promise<PopularProduct[]>;
}
