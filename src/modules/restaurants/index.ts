import Elysia from "elysia";
import { getManagedRestaurantRoute } from "./routes/get-managed-restaurant";
import { getRestaurantRoute } from "./routes/get-restaurant";
import { registerRestaurantRoute } from "./routes/register-restaurant";
import { updateProfileRoute } from "./routes/update-profile";
import type { GetManagedRestaurantUseCase } from "./use-cases/get-managed-restaurant";
import type { GetRestaurantWithProductsUseCase } from "./use-cases/get-restaurant-with-products";
import type { RegisterRestaurantUseCase } from "./use-cases/register-restaurant";
import type { UpdateProfileUseCase } from "./use-cases/update-profile";

export type {
  CreateRestaurantData,
  RestaurantRow,
  RestaurantsRepository,
  UpdateRestaurantData,
} from "./repositories/restaurants-repository";

export interface RestaurantsModuleDeps {
  registerRestaurant: RegisterRestaurantUseCase;
  getManagedRestaurant: GetManagedRestaurantUseCase;
  updateProfile: UpdateProfileUseCase;
  getRestaurant: GetRestaurantWithProductsUseCase;
}

export const restaurantsModule = ({
  registerRestaurant,
  getManagedRestaurant,
  updateProfile,
  getRestaurant,
}: RestaurantsModuleDeps) =>
  new Elysia()
    .use(registerRestaurantRoute(registerRestaurant))
    .use(getManagedRestaurantRoute(getManagedRestaurant))
    .use(updateProfileRoute(updateProfile))
    .use(getRestaurantRoute(getRestaurant));
