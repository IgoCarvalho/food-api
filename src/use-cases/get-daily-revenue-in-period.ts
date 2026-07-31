import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { and, between, eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { InvalidPeriodError } from "@/errors/invalid-period-error";
import { UnauthorizedError } from "@/errors/unauthorized-error";

dayjs.extend(utc);

interface GetDailyRevenueInPeriodParams {
  restaurantId?: string;
  from?: string;
  to?: string;
}

interface GetDailyRevenueInPeriodResult {
  revenuePerDay: Array<{
    date: string;
    revenue?: number;
  }>;
}

export class GetDailyRevenueInPeriodUseCase {
  async execute({
    restaurantId,
    from,
    to,
  }: GetDailyRevenueInPeriodParams): Promise<GetDailyRevenueInPeriodResult> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const startDate = from
      ? dayjs.utc(from)
      : dayjs().utc().subtract(7, "days");
    const endDateFallback = from ? startDate.add(7, "days") : dayjs.utc();
    const endDate = to ? dayjs.utc(to) : endDateFallback;

    if (startDate.isAfter(endDate) || endDate.diff(startDate, "days") > 7) {
      throw new InvalidPeriodError();
    }

    const orders = await db
      .select({
        createdAt: schema.orders.createdAt,
        totalInCents: schema.orders.totalInCents,
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          between(
            schema.orders.createdAt,
            startDate.startOf("day").format("YYYY-MM-DD HH:mm:ss"),
            endDate.endOf("day").format("YYYY-MM-DD HH:mm:ss")
          )
        )
      );

    const revenuePerDay = new Map<string, number>();
    for (const order of orders) {
      const day = dayjs(order.createdAt).format("YYYY-MM-DD");
      revenuePerDay.set(
        day,
        (revenuePerDay.get(day) || 0) + order.totalInCents
      );
    }

    const sortedDays = Array.from(revenuePerDay.keys()).sort((a, b) =>
      b.localeCompare(a)
    );

    return {
      revenuePerDay: sortedDays.map((day) => ({
        date: day,
        revenue: revenuePerDay.get(day),
      })),
    };
  }
}
