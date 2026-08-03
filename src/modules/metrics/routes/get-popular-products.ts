import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import type { GetPopularProductsUseCase } from "../use-cases/get-popular-products";

export const getPopularProductsRoute = (
  getPopularProducts: GetPopularProductsUseCase
) =>
  new Elysia()
    .use(authPlugin)
    .get("/metrics/popular-products", async ({ getCurrentUser }) => {
      const { restaurantId } = await getCurrentUser();

      return getPopularProducts.execute({ restaurantId });
    });
