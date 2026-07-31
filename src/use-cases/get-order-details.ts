import { db } from "@/database/client";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface GetOrderDetailsParams {
  orderId: string;
  restaurantId?: string;
}

export class GetOrderDetailsUseCase {
  async execute({ orderId, restaurantId }: GetOrderDetailsParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.restaurantId, restaurantId)),
      columns: {
        id: true,
        status: true,
        totalInCents: true,
        createdAt: true,
      },
      with: {
        customer: {
          columns: {
            name: true,
            phone: true,
            email: true,
          },
        },
        orderItems: {
          columns: {
            id: true,
            priceInCents: true,
            quantity: true,
          },
          with: {
            product: {
              columns: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new OrderNotFoundError();
    }

    return { order };
  }
}
