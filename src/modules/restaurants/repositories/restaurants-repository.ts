import type { CuisineType } from "@/shared/database/schema/restaurants";

export interface RestaurantRow {
  id: string;
  name: string;
  managerId: string;
  description: string | null;
  avatarUrl: string | null;
  coverImageUrl: string | null;
  phone: string | null;
  address: string | null;
  cuisineType: CuisineType | null;
  deliveryFee: number | null;
  minimumOrder: number | null;
  deliveryTimeMinutes: number | null;
  active: boolean;
  openingHours: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRestaurantData {
  name: string;
  managerId: string;
  description?: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  phone?: string;
  address?: string;
  cuisineType?: CuisineType;
  deliveryFee?: number;
  minimumOrder?: number;
  deliveryTimeMinutes?: number;
  active?: boolean;
  openingHours?: string;
}

export interface UpdateRestaurantData {
  name?: string;
  description?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  phone?: string | null;
  address?: string | null;
  cuisineType?: CuisineType | null;
  deliveryFee?: number | null;
  minimumOrder?: number | null;
  deliveryTimeMinutes?: number | null;
  active?: boolean;
  openingHours?: string | null;
}

export interface RestaurantsRepository {
  findById(id: string): Promise<RestaurantRow | null>;
  findByManagerId(managerId: string): Promise<RestaurantRow | null>;
  create(data: CreateRestaurantData): Promise<RestaurantRow>;
  update(id: string, data: UpdateRestaurantData): Promise<void>;
}
