export interface RestaurantRow {
  id: string;
  name: string;
  managerId: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRestaurantData {
  name: string;
  managerId: string;
  description?: string;
}

export interface UpdateRestaurantData {
  name: string;
  description?: string;
}

export interface RestaurantsRepository {
  findById(id: string): Promise<RestaurantRow | null>;
  findByManagerId(managerId: string): Promise<RestaurantRow | null>;
  create(data: CreateRestaurantData): Promise<RestaurantRow>;
  update(id: string, data: UpdateRestaurantData): Promise<void>;
}
