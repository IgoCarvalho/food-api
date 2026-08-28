import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface ListMyOrdersParams {
  userId?: string;
}

export class ListMyOrdersUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({ userId }: ListMyOrdersParams) {
    if (!userId) {
      throw new UnauthorizedError();
    }

    const orders = await this.ordersRepository.findManyByCustomerId(userId);

    return { orders };
  }
}
