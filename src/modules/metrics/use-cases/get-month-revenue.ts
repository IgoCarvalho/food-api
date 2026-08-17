import dayjs from "dayjs";
import type { OrdersRepository } from "@/modules/orders";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { calculatePercentageDifference } from "../services/calculate-percentage-difference";

interface GetMonthRevenueParams {
  restaurantId?: string;
}

interface GetMonthRevenueResult {
  revenue: number;
  diffFromLastMonth: number;
}

export class GetMonthRevenueUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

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

    const orders = await this.ordersRepository.findByPeriod({
      restaurantId,
      from: startOfLastMonth.format("YYYY-MM-DD HH:mm:ss"),
    });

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

    const percentageDifference = calculatePercentageDifference({
      currentValue: currentMonthRevenueValue,
      lastValue: lastMonthRevenueValue,
    });

    return {
      revenue: currentMonthRevenueValue,
      diffFromLastMonth: percentageDifference,
    };
  }
}
