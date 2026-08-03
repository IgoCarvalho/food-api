import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import type { OrdersRepository } from "@/modules/orders";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { InvalidPeriodError } from "../errors/invalid-period-error";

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
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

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

    const orders = await this.ordersRepository.findByPeriod({
      restaurantId,
      from: startDate.startOf("day").format("YYYY-MM-DD HH:mm:ss"),
      to: endDate.endOf("day").format("YYYY-MM-DD HH:mm:ss"),
    });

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
