import { and, eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { OrderNotCancellableError } from "@/errors/order-not-cancellable-error";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface CancelOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class CancelOrderUseCase {
  async execute({ orderId, restaurantId }: CancelOrderParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.restaurantId, restaurantId)),
    });

    if (!order) {
      throw new OrderNotFoundError();
    }

    const cancellableStatuses = ["pending", "processing"];

    if (!cancellableStatuses.includes(order.status)) {
      throw new OrderNotCancellableError();
    }

    await db
      .update(schema.orders)
      .set({
        status: "canceled",
      })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.restaurantId, restaurantId)
        )
      );
  }
}
