import dayjs from "dayjs";
import { and, eq, gte } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { calculatePercentageDiference } from "@/services/calculate-percentage-diference";

interface GetMonthRevenueParams {
  restaurantId?: string;
}

interface GetMonthRevenueResult {
  revenue: number;
  diffFromLastMonth: number;
}

export class GetMonthRevenueUseCase {
  async execute({
    restaurantId,
  }: GetMonthRevenueParams): Promise<GetMonthRevenueResult> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const lastMonth = today.subtract(1, "month");
    const startOfLastMonth = lastMonth.startOf("month");

    const currentMonthWithYear = today.format("YYYY-MM");
    const lastMonthWithYear = lastMonth.format("YYYY-MM");

    const orders = await db
      .select({
        createdAt: schema.orders.createdAt,
        totalInCents: schema.orders.totalInCents,
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          gte(
            schema.orders.createdAt,
            startOfLastMonth.format("YYYY-MM-DD HH:mm:ss")
          )
        )
      );

    const monthRevenue = new Map<string, number>();
    for (const order of orders) {
      const month = dayjs(order.createdAt).format("YYYY-MM");
      monthRevenue.set(
        month,
        (monthRevenue.get(month) || 0) + order.totalInCents
      );
    }

    const currentMonthRevenueValue =
      monthRevenue.get(currentMonthWithYear) || 0;
    const lastMonthRevenueValue = monthRevenue.get(lastMonthWithYear) || 0;

    const percentageDifference = calculatePercentageDiference({
      currentValue: currentMonthRevenueValue,
      lastValue: lastMonthRevenueValue,
    });

    return {
      revenue: currentMonthRevenueValue,
      diffFromLastMonth: percentageDifference,
    };
  }
}
