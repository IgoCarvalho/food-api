import dayjs from "dayjs";
import { and, eq, gte, sql, sum } from "drizzle-orm";
import Elysia from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

export const getMonthRevenue = new Elysia()
  .use(authPlugin)
  .get("/metrics/month-revenue/", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const lasMonth = today.subtract(1, "month");
    const startOfLastMonth = lasMonth.startOf("month");

    const currentMonthWithYear = today.format("YYYY-MM");
    const lastMonthWithYear = lasMonth.format("YYYY-MM");

    const monthsRevenue = await db
      .select({
        monthWithYear: sql<string>`TO_CHAR(${schema.orders.createdAt}, 'YYYY-MM')`,
        revenue: sum(schema.orders.totalInCents).mapWith(Number),
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          gte(schema.orders.createdAt, startOfLastMonth.toDate())
        )
      )
      .groupBy((fields) => fields.monthWithYear);

    const currentMonthRevenue = monthsRevenue.find(
      (month) => month.monthWithYear === currentMonthWithYear
    );
    const lastMonthRevenue = monthsRevenue.find(
      (month) => month.monthWithYear === lastMonthWithYear
    );

    let percentageDifference = 0;

    if (currentMonthRevenue && lastMonthRevenue) {
      const revenueDiffFromLastMonth =
        currentMonthRevenue.revenue - lastMonthRevenue.revenue;

      percentageDifference =
        revenueDiffFromLastMonth !== 0
          ? (revenueDiffFromLastMonth / lastMonthRevenue.revenue) * 100
          : 0;
    }

    return {
      revenue: currentMonthRevenue?.revenue || 0,
      diffFromLastMonth: Number(percentageDifference.toFixed(2)),
    };
  });
