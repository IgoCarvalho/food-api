import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import { RestaurantNotFoundError } from "../errors/restaurant-not-found-error";
import { UserIsNotAManagerError } from "../errors/user-is-not-a-manager-error";
import type { GetManagedRestaurantUseCase } from "../use-cases/get-managed-restaurant";

export const getManagedRestaurantRoute = (
  getManagedRestaurant: GetManagedRestaurantUseCase
) =>
  new Elysia()
    .use(authPlugin)
    .onError({ as: "scoped" }, ({ error, status }) => {
      if (error instanceof UserIsNotAManagerError) {
        return status(401, error.message);
      }

      if (error instanceof RestaurantNotFoundError) {
        return status(404, error.message);
      }
    })
    .get("/managed-restaurant", async ({ getCurrentUser }) => {
      const { restaurantId } = await getCurrentUser();

      return getManagedRestaurant.execute({ restaurantId });
    });
