import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetDayOrdersAmountUseCase } from "@/use-cases/get-day-orders-amount";

export const getDayOrdersAmount = new Elysia()
  .use(authPlugin)
  .get("/metrics/day-orders-amount", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    return new GetDayOrdersAmountUseCase().execute({ restaurantId });
  });
