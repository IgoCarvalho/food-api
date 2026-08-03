import { and, desc, eq, ne, sum } from "drizzle-orm";
import { db } from "@/shared/database/client";
import { orderItems } from "@/shared/database/schema/order-items";
import { orders } from "@/shared/database/schema/orders";
import { products } from "@/shared/database/schema/products";
import type {
  PopularProduct,
  ProductRow,
  ProductsRepository,
} from "../products-repository";

export class SqliteProductsRepository implements ProductsRepository {
  async findManyByRestaurantId(restaurantId: string): Promise<ProductRow[]> {
    return await db
      .select()
      .from(products)
      .where(eq(products.restaurantId, restaurantId));
  }

  async findPopularByRestaurantId(
    restaurantId: string
  ): Promise<PopularProduct[]> {
    const popularProducts = await db
      .select({
        product: products.name,
        amount: sum(orderItems.quantity).mapWith(Number),
      })
      .from(orderItems)
      .leftJoin(orders, eq(orderItems.orderId, orders.id))
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(
        and(
          eq(orders.restaurantId, restaurantId),
          ne(orders.status, "canceled")
        )
      )
      .groupBy(products.name)
      .orderBy((fields) => desc(fields.amount))
      .limit(5);

    return popularProducts.map(({ product, amount }) => ({
      product: product ?? "",
      amount,
    }));
  }
}
