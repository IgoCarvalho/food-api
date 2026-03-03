import dayjs from "dayjs";
import { and, count, eq, gte, sql } from "drizzle-orm";
import Elysia from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { calculatePercentageDiference } from "@/services/calculate-percentage-diference";

export const getMonthCanceledOrdersAmount = new Elysia()
  .use(authPlugin)
  .get("/metrics/month-canceled-orders-amount", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const lastMonth = today.subtract(1, "month");
    const startOfLastMonth = lastMonth.startOf("month");

    const ordersPerMonth = await db
      .select({
        month: sql<string>`TO_CHAR(${schema.orders.createdAt}, 'YYYY-MM')`,
        amount: count(),
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          gte(schema.orders.createdAt, startOfLastMonth.toDate()),
          eq(schema.orders.status, "canceled")
        )
      )
      .groupBy((fields) => fields.month);

    const currentMonthWithYear = today.format("YYYY-MM");
    const currentMonthOrders = ordersPerMonth.find(
      (order) => order.month === currentMonthWithYear
    );
    const currentMonthOrdersAmount = currentMonthOrders?.amount || 0;

    const lastMonthWithYear = lastMonth.format("YYYY-MM");
    const lastMonthOrders = ordersPerMonth.find(
      (order) => order.month === lastMonthWithYear
    );
    const lastMonthOrdersAmount = lastMonthOrders?.amount || 0;

    const diffFromLastMonth = calculatePercentageDiference({
      currentValue: currentMonthOrdersAmount,
      lastValue: lastMonthOrdersAmount,
    });

    return {
      amount: currentMonthOrdersAmount,
      diffFromLastMonth,
    };
  });
