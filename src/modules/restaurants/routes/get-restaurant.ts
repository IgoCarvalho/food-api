import Elysia, { t } from "elysia";
import { RestaurantNotFoundError } from "../errors/restaurant-not-found-error";
import type { GetRestaurantWithProductsUseCase } from "../use-cases/get-restaurant-with-products";

const paramsSchema = t.Object({
  restaurantId: t.String(),
});

export const getRestaurantRoute = (
  getRestaurant: GetRestaurantWithProductsUseCase
) =>
  new Elysia()
    .onError({ as: "scoped" }, ({ error, status }) => {
      if (error instanceof RestaurantNotFoundError) {
        return status(404, error.message);
      }
    })
    .get(
      "/restaurants/:restaurantId",
      async ({ params }) => {
        const { restaurantId } = params;

        return await getRestaurant.execute({ restaurantId });
      },
      {
        params: paramsSchema,
      }
    );
