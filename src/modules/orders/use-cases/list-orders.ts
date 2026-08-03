import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type {
  OrderStatus,
  OrdersRepository,
} from "../repositories/orders-repository";

export interface ListOrdersParams {
  restaurantId?: string;
  customerName?: string;
  orderId?: string;
  status?: OrderStatus;
  page?: number;
}

export class ListOrdersUseCase {
  private readonly ordersRepository: OrdersRepository;

  constructor(ordersRepository: OrdersRepository) {
    this.ordersRepository = ordersRepository;
  }

  async execute({
    restaurantId,
    customerName,
    orderId,
    status,
    page = 1,
  }: ListOrdersParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    return await this.ordersRepository.list({
      restaurantId,
      customerName,
      orderId,
      status,
      page,
    });
  }
}
