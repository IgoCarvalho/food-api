import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import { OrderNotProcessingError } from "../errors/order-not-processing-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface DispatchOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class DispatchOrderUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({ orderId, restaurantId }: DispatchOrderParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await this.ordersRepository.findById(orderId, restaurantId);

    if (!order) {
      throw new OrderNotFoundError();
    }

    if (order.status !== "processing") {
      throw new OrderNotProcessingError();
    }

    await this.ordersRepository.updateStatus(
      orderId,
      restaurantId,
      "delivering"
    );
  }
}
