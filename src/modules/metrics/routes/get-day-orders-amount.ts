import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import type { GetDayOrdersAmountUseCase } from "../use-cases/get-day-orders-amount";

export const getDayOrdersAmountRoute = (
  getDayOrdersAmount: GetDayOrdersAmountUseCase
) =>
  new Elysia()
    .use(authPlugin)
    .get("/metrics/day-orders-amount", async ({ getCurrentUser }) => {
      const { restaurantId } = await getCurrentUser();

      return getDayOrdersAmount.execute({ restaurantId });
    });
