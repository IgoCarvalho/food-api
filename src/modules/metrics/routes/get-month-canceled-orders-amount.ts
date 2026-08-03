import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import type { GetMonthCanceledOrdersAmountUseCase } from "../use-cases/get-month-canceled-orders-amount";

export const getMonthCanceledOrdersAmountRoute = (
  getMonthCanceledOrdersAmount: GetMonthCanceledOrdersAmountUseCase
) =>
  new Elysia()
    .use(authPlugin)
    .get(
      "/metrics/month-canceled-orders-amount",
      async ({ getCurrentUser }) => {
        const { restaurantId } = await getCurrentUser();

        return getMonthCanceledOrdersAmount.execute({ restaurantId });
      }
    );
