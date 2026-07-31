import { and, desc, eq, ne, sum } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface GetPopularProductsParams {
  restaurantId?: string;
}

export class GetPopularProductsUseCase {
  async execute({ restaurantId }: GetPopularProductsParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const popularProducts = await db
      .select({
        product: schema.products.name,
        amount: sum(schema.orderItems.quantity).mapWith(Number),
      })
      .from(schema.orderItems)
      .leftJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
      .leftJoin(
        schema.products,
        eq(schema.orderItems.productId, schema.products.id)
      )
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          ne(schema.orders.status, "canceled")
        )
      )
      .groupBy(schema.products.name)
      .orderBy((fields) => desc(fields.amount))
      .limit(5);

    return {
      popularProducts,
    };
  }
}
