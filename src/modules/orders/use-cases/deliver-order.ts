import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { OrderNotDeliveringError } from "../errors/order-not-delivering-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface DeliverOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class DeliverOrderUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({ orderId, restaurantId }: DeliverOrderParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await this.ordersRepository.findById(orderId, restaurantId);

    if (!order) {
      throw new OrderNotFoundError();
    }

    if (order.status !== "delivering") {
      throw new OrderNotDeliveringError();
    }

    await this.ordersRepository.updateStatus(
      orderId,
      restaurantId,
      "delivered"
    );
  }
}
