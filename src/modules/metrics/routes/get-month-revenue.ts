import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import type { GetMonthRevenueUseCase } from "../use-cases/get-month-revenue";

export const getMonthRevenueRoute = (getMonthRevenue: GetMonthRevenueUseCase) =>
  new Elysia()
    .use(authPlugin)
    .get("/metrics/month-revenue", async ({ getCurrentUser }) => {
      const { restaurantId } = await getCurrentUser();

      return getMonthRevenue.execute({ restaurantId });
    });
