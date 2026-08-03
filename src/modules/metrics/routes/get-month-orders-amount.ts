import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import type { GetMonthOrdersAmountUseCase } from "../use-cases/get-month-orders-amount";

export const getMonthOrdersAmountRoute = (
  getMonthOrdersAmount: GetMonthOrdersAmountUseCase
) =>
  new Elysia()
    .use(authPlugin)
    .get("/metrics/month-orders-amount", async ({ getCurrentUser }) => {
      const { restaurantId } = await getCurrentUser();

      return getMonthOrdersAmount.execute({ restaurantId });
    });
