import { and, eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { OrderNotDeliveringError } from "@/errors/order-not-delivering-error";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface DeliverOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class DeliverOrderUseCase {
  async execute({ orderId, restaurantId }: DeliverOrderParams): Promise<void> {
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

    if (order.status !== "delivering") {
      throw new OrderNotDeliveringError();
    }

    await db
      .update(schema.orders)
      .set({
        status: "delivered",
      })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.restaurantId, restaurantId)
        )
      );
  }
}
