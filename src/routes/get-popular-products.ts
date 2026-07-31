import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetPopularProductsUseCase } from "@/use-cases/get-popular-products";

export const getPopularProducts = new Elysia()
  .use(authPlugin)
  .get("/metrics/popular-products", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    return new GetPopularProductsUseCase().execute({ restaurantId });
  });
