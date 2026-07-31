import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetMonthCanceledOrdersAmountUseCase } from "@/use-cases/get-month-canceled-orders-amount";

export const getMonthCanceledOrdersAmount = new Elysia()
  .use(authPlugin)
  .get("/metrics/month-canceled-orders-amount", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    return new GetMonthCanceledOrdersAmountUseCase().execute({ restaurantId });
  });
