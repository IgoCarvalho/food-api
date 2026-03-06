import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { and, between, desc, eq, sql, sum } from "drizzle-orm";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

dayjs.extend(utc);

const querySchema = t.Object({
  from: t.Optional(t.String()),
  to: t.Optional(t.String()),
});

export const getDailyRevenueInPeriod = new Elysia().use(authPlugin).get(
  "/metrics/daily-revenue-in-period",
  async ({ query, status, getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const { from, to } = query;

    const startDate = from
      ? dayjs.utc(from)
      : dayjs().utc().subtract(7, "days");
    const endDateFallback = from ? startDate.add(7, "days") : dayjs.utc();
    const endDate = to ? dayjs.utc(to) : endDateFallback;

    if (startDate.isAfter(endDate) || endDate.diff(startDate, "days") > 7) {
      return status(400, {
        message: "Invalid period.",
      });
    }

    const revenuePerDay = await db
      .select({
        date: sql<string>`TO_CHAR(${schema.orders.createdAt}, 'YYYY-MM-DD')`,
        revenue: sum(schema.orders.totalInCents).mapWith(Number),
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          between(
            schema.orders.createdAt,
            startDate.startOf("day").toDate(),
            endDate.endOf("day").toDate()
          )
        )
      )
      .orderBy((fields) => desc(fields.date))
      .groupBy((fields) => fields.date);

    return {
      revenuePerDay,
    };
  },
  {
    query: querySchema,
  }
);
