import Elysia, { t } from "elysia";
import { InvalidPeriodError } from "@/errors/invalid-period-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetDailyRevenueInPeriodUseCase } from "@/use-cases/get-daily-revenue-in-period";

const querySchema = t.Object({
  from: t.Optional(t.String()),
  to: t.Optional(t.String()),
});

export const getDailyRevenueInPeriod = new Elysia()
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

      return new GetDailyRevenueInPeriodUseCase().execute({
        restaurantId,
        from,
        to,
      });
    },
    {
      query: querySchema,
    }
  );
