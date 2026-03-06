import { and, desc, eq, ne, sum } from "drizzle-orm";
import Elysia from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

export const getPopularProducts = new Elysia()
  .use(authPlugin)
  .get("/metrics/popular-products", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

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
  });
