import { and, eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { OrderNotPendingError } from "@/errors/order-not-pending-error";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface ApproveOrderParams {
  orderId: string;
  restaurantId?: string;
}

export class ApproveOrderUseCase {
  async execute({ orderId, restaurantId }: ApproveOrderParams): Promise<void> {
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

    if (order.status !== "pending") {
      throw new OrderNotPendingError();
    }

    await db
      .update(schema.orders)
      .set({
        status: "processing",
      })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.restaurantId, restaurantId)
        )
      );
  }
}
