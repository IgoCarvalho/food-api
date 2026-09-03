import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { OrderNotCancellableError } from "../errors/order-not-cancellable-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface CancelOrderParams {
  orderId: string;
  userId?: string;
  restaurantId?: string;
}

export class CancelOrderUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({
    orderId,
    userId,
    restaurantId,
  }: CancelOrderParams): Promise<void> {
    if (!restaurantId) {
      await this.cancelCustomerOrder({ orderId, userId });
      return;
    }

    await this.cancelManagerOrder({ orderId, restaurantId });
  }

  private async cancelManagerOrder({
    orderId,
    restaurantId,
  }: {
    orderId: string;
    restaurantId: string;
  }): Promise<void> {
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

  private async cancelCustomerOrder({
    orderId,
    userId,
  }: {
    orderId: string;
    userId?: string;
  }): Promise<void> {
    if (!userId) {
      throw new UnauthorizedError();
    }

    const order = await this.ordersRepository.findByIdAndCustomerId(
      orderId,
      userId
    );

    if (!order) {
      throw new OrderNotFoundError();
    }

    if (order.status !== "pending") {
      throw new OrderNotCancellableError();
    }

    await this.ordersRepository.updateStatusByCustomer(
      orderId,
      userId,
      "canceled"
    );
  }
}
