export interface ProductRow {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  imageUrl: string | null;
  category: string | null;
  active: boolean;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  name: string;
  description?: string;
  priceInCents: number;
  imageUrl?: string;
  category?: string;
  active?: boolean;
  restaurantId: string;
}

export interface UpdateProductData {
  name?: string;
  description?: string | null;
  priceInCents?: number;
  imageUrl?: string | null;
  category?: string | null;
  active?: boolean;
}

export interface PopularProduct {
  product: string;
  amount: number;
}

export interface ProductsRepository {
  findById(id: string, restaurantId: string): Promise<ProductRow | null>;
  findManyByRestaurantId(restaurantId: string): Promise<ProductRow[]>;
  findActiveByRestaurantId(restaurantId: string): Promise<ProductRow[]>;
  findPopularByRestaurantId(restaurantId: string): Promise<PopularProduct[]>;
  create(data: CreateProductData): Promise<ProductRow>;
  update(id: string, data: UpdateProductData): Promise<void>;
  delete(id: string): Promise<void>;
}
