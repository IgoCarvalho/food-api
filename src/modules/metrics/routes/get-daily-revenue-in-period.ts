import Elysia, { t } from "elysia";
import { authPlugin } from "@/modules/auth";
import { InvalidPeriodError } from "../errors/invalid-period-error";
import type { GetDailyRevenueInPeriodUseCase } from "../use-cases/get-daily-revenue-in-period";

const querySchema = t.Object({
  from: t.Optional(t.String()),
  to: t.Optional(t.String()),
});

export const getDailyRevenueInPeriodRoute = (
  getDailyRevenueInPeriod: GetDailyRevenueInPeriodUseCase
) =>
  new Elysia()
    .use(authPlugin)
    .onError({ as: "scoped" }, ({ error, status }) => {
      if (error instanceof InvalidPeriodError) {
        return status(400, {
          message: error.message,
        });
      }
    })
    .get(
      "/metrics/daily-revenue-in-period",
      async ({ query, getCurrentUser }) => {
        const { restaurantId } = await getCurrentUser();
        const { from, to } = query;

        return getDailyRevenueInPeriod.execute({
          restaurantId,
          from,
          to,
        });
      },
      {
        query: querySchema,
      }
    );
