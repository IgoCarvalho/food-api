import dayjs from "dayjs";
import { and, eq, gte } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { calculatePercentageDiference } from "@/services/calculate-percentage-diference";

interface GetMonthCanceledOrdersAmountParams {
  restaurantId?: string;
}

interface GetMonthCanceledOrdersAmountResult {
  amount: number;
  diffFromLastMonth: number;
}

export class GetMonthCanceledOrdersAmountUseCase {
  async execute({
    restaurantId,
  }: GetMonthCanceledOrdersAmountParams): Promise<GetMonthCanceledOrdersAmountResult> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const lastMonth = today.subtract(1, "month");
    const startOfLastMonth = lastMonth.startOf("month");

    const orders = await db
      .select({ createdAt: schema.orders.createdAt })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          gte(
            schema.orders.createdAt,
            startOfLastMonth.format("YYYY-MM-DD HH:mm:ss")
          ),
          eq(schema.orders.status, "canceled")
        )
      );

    const monthCounts = new Map<string, number>();
    for (const order of orders) {
      const month = dayjs(order.createdAt).format("YYYY-MM");
      monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
    }

    const currentMonthWithYear = today.format("YYYY-MM");
    const lastMonthWithYear = lastMonth.format("YYYY-MM");
    const currentMonthOrdersAmount = monthCounts.get(currentMonthWithYear) || 0;
    const lastMonthOrdersAmount = monthCounts.get(lastMonthWithYear) || 0;

    const diffFromLastMonth = calculatePercentageDiference({
      currentValue: currentMonthOrdersAmount,
      lastValue: lastMonthOrdersAmount,
    });

    return {
      amount: currentMonthOrdersAmount,
      diffFromLastMonth,
    };
  }
}
