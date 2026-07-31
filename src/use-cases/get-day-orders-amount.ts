import dayjs from "dayjs";
import { and, eq, gte } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { calculatePercentageDiference } from "@/services/calculate-percentage-diference";

interface GetDayOrdersAmountParams {
  restaurantId?: string;
}

interface GetDayOrdersAmountResult {
  amount: number;
  diffFromYesterday: number;
}

export class GetDayOrdersAmountUseCase {
  async execute({
    restaurantId,
  }: GetDayOrdersAmountParams): Promise<GetDayOrdersAmountResult> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const yesterday = today.subtract(1, "day");
    const startOfYesterday = yesterday.startOf("day");

    const orders = await db
      .select({ createdAt: schema.orders.createdAt })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          gte(
            schema.orders.createdAt,
            startOfYesterday.format("YYYY-MM-DD HH:mm:ss")
          )
        )
      );

    const dayCounts = new Map<string, number>();
    for (const order of orders) {
      const day = dayjs(order.createdAt).format("YYYY-MM-DD");
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    }

    const todayFormattedDate = today.format("YYYY-MM-DD");
    const yesterdayFormattedDate = yesterday.format("YYYY-MM-DD");
    const todayOrdersAmount = dayCounts.get(todayFormattedDate) || 0;
    const yesterdayOrdersAmount = dayCounts.get(yesterdayFormattedDate) || 0;

    const diffFromYesterday = calculatePercentageDiference({
      currentValue: todayOrdersAmount,
      lastValue: yesterdayOrdersAmount,
    });

    return {
      amount: todayOrdersAmount,
      diffFromYesterday,
    };
  }
}
