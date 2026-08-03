import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import { OrderNotPendingError } from "../errors/order-not-pending-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface ApproveOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class ApproveOrderUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({ orderId, restaurantId }: ApproveOrderParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await this.ordersRepository.findById(orderId, restaurantId);

    if (!order) {
      throw new OrderNotFoundError();
    }

    if (order.status !== "pending") {
      throw new OrderNotPendingError();
    }

    await this.ordersRepository.updateStatus(
      orderId,
      restaurantId,
      "processing"
    );
  }
}
