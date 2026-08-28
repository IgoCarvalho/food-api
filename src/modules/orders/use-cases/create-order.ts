import type { ProductsRepository } from "@/modules/products";
import { ProductNotFoundError } from "@/modules/products/errors/product-not-found-error";
import type { RestaurantsRepository } from "@/modules/restaurants";
import { RestaurantNotFoundError } from "@/modules/restaurants/errors/restaurant-not-found-error";
import { ProductNotAvailableError } from "../errors/product-not-available-error";
import type { OrdersRepository } from "../repositories/orders-repository";

interface CreateOrderItemParams {
  productId: string;
  quantity: number;
}

interface CreateOrderParams {
  customerId: string;
  restaurantId: string;
  deliveryAddress?: string;
  notes?: string;
  paymentMethod?: string;
  items: CreateOrderItemParams[];
}

export class CreateOrderUseCase {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsRepository: ProductsRepository,
    private readonly restaurantsRepository: RestaurantsRepository
  ) {}

  async execute({
    customerId,
    restaurantId,
    deliveryAddress,
    notes,
    paymentMethod,
    items,
  }: CreateOrderParams) {
    const restaurant = await this.restaurantsRepository.findById(restaurantId);

    if (!restaurant) {
      throw new RestaurantNotFoundError();
    }

    const orderItems: Array<{
      productId: string;
      priceInCents: number;
      quantity: number;
    }> = [];

    for (const item of items) {
      const product = await this.productsRepository.findById(
        item.productId,
        restaurantId
      );

      if (!product) {
        throw new ProductNotFoundError();
      }

      if (!product.active) {
        throw new ProductNotAvailableError();
      }

      orderItems.push({
        productId: product.id,
        priceInCents: product.priceInCents,
        quantity: item.quantity,
      });
    }

    const itemsTotalInCents = orderItems.reduce(
      (total, item) => total + item.priceInCents * item.quantity,
      0
    );

    const totalInCents = itemsTotalInCents + (restaurant.deliveryFee ?? 0);

    const order = await this.ordersRepository.create({
      customerId,
      restaurantId,
      totalInCents,
      deliveryAddress,
      notes,
      paymentMethod,
      items: orderItems,
    });

    return {
      order: {
        id: order.id,
        status: order.status,
        totalInCents: order.totalInCents,
        createdAt: order.createdAt,
      },
    };
  }
}
