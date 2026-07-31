import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetMonthRevenueUseCase } from "@/use-cases/get-month-revenue";

export const getMonthRevenue = new Elysia()
  .use(authPlugin)
  .get("/metrics/month-revenue", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    return new GetMonthRevenueUseCase().execute({ restaurantId });
  });
