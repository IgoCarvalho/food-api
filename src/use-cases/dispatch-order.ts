import { and, eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { OrderNotProcessingError } from "@/errors/order-not-processing-error";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface DispatchOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class DispatchOrderUseCase {
  async execute({ orderId, restaurantId }: DispatchOrderParams): Promise<void> {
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

    if (order.status !== "processing") {
      throw new OrderNotProcessingError();
    }

    await db
      .update(schema.orders)
      .set({
        status: "delivering",
      })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.restaurantId, restaurantId)
        )
      );
  }
}
