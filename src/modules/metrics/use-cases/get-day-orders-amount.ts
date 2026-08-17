import dayjs from "dayjs";
import type { OrdersRepository } from "@/modules/orders";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { calculatePercentageDifference } from "../services/calculate-percentage-difference";

interface GetDayOrdersAmountParams {
  restaurantId?: string;
}

interface GetDayOrdersAmountResult {
  amount: number;
  diffFromYesterday: number;
}

export class GetDayOrdersAmountUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({
    restaurantId,
  }: GetDayOrdersAmountParams): Promise<GetDayOrdersAmountResult> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const today = dayjs();
    const yesterday = today.subtract(1, "day");
    const startOfYesterday = yesterday.startOf("day");

    const orders = await this.ordersRepository.findByPeriod({
      restaurantId,
      from: startOfYesterday.format("YYYY-MM-DD HH:mm:ss"),
    });

    const dayCounts = new Map<string, number>();
    for (const order of orders) {
      const day = dayjs(order.createdAt).format("YYYY-MM-DD");
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    }

    const todayFormattedDate = today.format("YYYY-MM-DD");
    const yesterdayFormattedDate = yesterday.format("YYYY-MM-DD");
    const todayOrdersAmount = dayCounts.get(todayFormattedDate) || 0;
    const yesterdayOrdersAmount = dayCounts.get(yesterdayFormattedDate) || 0;

    const diffFromYesterday = calculatePercentageDifference({
      currentValue: todayOrdersAmount,
      lastValue: yesterdayOrdersAmount,
    });

    return {
      amount: todayOrdersAmount,
      diffFromYesterday,
    };
  }
}
