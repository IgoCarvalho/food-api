import dayjs from "dayjs";
import { and, count, eq, gte, sql } from "drizzle-orm";
import Elysia from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { calculatePercentageDiference } from "@/services/calculate-percentage-diference";

export const getDayOrdersAmount = new Elysia()
  .use(authPlugin)
  .get("/metrics/day-orders-amount", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const yesterday = today.subtract(1, "day");
    const startOfYesterday = yesterday.startOf("day");

    const ordersPerDay = await db
      .select({
        day: sql<string>`TO_CHAR(${schema.orders.createdAt}, 'YYYY-MM-DD')`,
        amount: count(),
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          gte(schema.orders.createdAt, startOfYesterday.toDate())
        )
      )
      .groupBy((fields) => fields.day);

    const todayFormattedDate = today.format("YYYY-MM-DD");
    const todayOrders = ordersPerDay.find(
      (order) => order.day === todayFormattedDate
    );
    const todayOrdersAmount = todayOrders?.amount || 0;

    const yesterdayFormattedDate = yesterday.format("YYYY-MM-DD");
    const yesterdayOrders = ordersPerDay.find(
      (order) => order.day === yesterdayFormattedDate
    );
    const yesterdayOrdersAmount = yesterdayOrders?.amount || 0;

    const diffFromYesterday = calculatePercentageDiference({
      currentValue: todayOrdersAmount,
      lastValue: yesterdayOrdersAmount,
    });

    return {
      amount: todayOrdersAmount,
      diffFromYesterday,
    };
  });
