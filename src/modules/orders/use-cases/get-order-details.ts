import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface GetOrderDetailsParams {
  orderId: string;
  restaurantId?: string;
}

export class GetOrderDetailsUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({ orderId, restaurantId }: GetOrderDetailsParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await this.ordersRepository.getOrderDetails(
      orderId,
      restaurantId
    );

    if (!order) {
      throw new OrderNotFoundError();
    }

    return { order };
  }
}
