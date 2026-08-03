import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { OrderNotCancellableError } from "../errors/order-not-cancellable-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface CancelOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class CancelOrderUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({ orderId, restaurantId }: CancelOrderParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await this.ordersRepository.findById(orderId, restaurantId);

    if (!order) {
      throw new OrderNotFoundError();
    }

    const cancellableStatuses = ["pending", "processing"];

    if (!cancellableStatuses.includes(order.status)) {
      throw new OrderNotCancellableError();
    }

    await this.ordersRepository.updateStatus(orderId, restaurantId, "canceled");
  }
}
