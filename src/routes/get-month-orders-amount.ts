import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetMonthOrdersAmountUseCase } from "@/use-cases/get-month-orders-amount";

export const getMonthOrdersAmount = new Elysia()
  .use(authPlugin)
  .get("/metrics/month-orders-amount", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    return new GetMonthOrdersAmountUseCase().execute({ restaurantId });
  });
