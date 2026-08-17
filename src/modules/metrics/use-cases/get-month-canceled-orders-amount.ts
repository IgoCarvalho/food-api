import dayjs from "dayjs";
import type { OrdersRepository } from "@/modules/orders";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { calculatePercentageDifference } from "../services/calculate-percentage-difference";

interface GetMonthCanceledOrdersAmountParams {
  restaurantId?: string;
}

interface GetMonthCanceledOrdersAmountResult {
  amount: number;
  diffFromLastMonth: number;
}

export class GetMonthCanceledOrdersAmountUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({
    restaurantId,
  }: GetMonthCanceledOrdersAmountParams): Promise<GetMonthCanceledOrdersAmountResult> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const lastMonth = today.subtract(1, "month");
    const startOfLastMonth = lastMonth.startOf("month");

    const orders = await this.ordersRepository.findByPeriod({
      restaurantId,
      from: startOfLastMonth.format("YYYY-MM-DD HH:mm:ss"),
      status: "canceled",
    });

    const monthCounts = new Map<string, number>();
    for (const order of orders) {
      const month = dayjs(order.createdAt).format("YYYY-MM");
      monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
    }

    const currentMonthWithYear = today.format("YYYY-MM");
    const lastMonthWithYear = lastMonth.format("YYYY-MM");
    const currentMonthOrdersAmount = monthCounts.get(currentMonthWithYear) || 0;
    const lastMonthOrdersAmount = monthCounts.get(lastMonthWithYear) || 0;

    const diffFromLastMonth = calculatePercentageDifference({
      currentValue: currentMonthOrdersAmount,
      lastValue: lastMonthOrdersAmount,
    });

    return {
      amount: currentMonthOrdersAmount,
      diffFromLastMonth,
    };
  }
}
