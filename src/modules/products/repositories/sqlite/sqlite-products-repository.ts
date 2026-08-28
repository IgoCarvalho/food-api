import { and, desc, eq, ne, sum } from "drizzle-orm";
import type { AppDb } from "@/shared/database/client";
import { orderItems } from "@/shared/database/schema/order-items";
import { orders } from "@/shared/database/schema/orders";
import { products } from "@/shared/database/schema/products";
import type {
  CreateProductData,
  PopularProduct,
  ProductRow,
  ProductsRepository,
  UpdateProductData,
} from "../products-repository";

export class SqliteProductsRepository implements ProductsRepository {
  constructor(private readonly db: AppDb) {}

  async findById(id: string, restaurantId: string): Promise<ProductRow | null> {
    const product = await this.db.query.products.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, id), eq(fields.restaurantId, restaurantId)),
    });

    return product ?? null;
  }

  async findManyByRestaurantId(restaurantId: string): Promise<ProductRow[]> {
    return await this.db
      .select()
      .from(products)
      .where(eq(products.restaurantId, restaurantId))
      .orderBy(desc(products.createdAt));
  }

  async findActiveByRestaurantId(restaurantId: string): Promise<ProductRow[]> {
    return await this.db
      .select()
      .from(products)
      .where(
        and(eq(products.restaurantId, restaurantId), eq(products.active, true))
      )
      .orderBy(desc(products.createdAt));
  }

  async findPopularByRestaurantId(
    restaurantId: string
  ): Promise<PopularProduct[]> {
    const popularProducts = await this.db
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

  async create(data: CreateProductData): Promise<ProductRow> {
    const [product] = await this.db.insert(products).values(data).returning();

    if (!product) {
      throw new Error("Failed to create product.");
    }

    return product;
  }

  async update(id: string, data: UpdateProductData): Promise<void> {
    await this.db
      .update(products)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(products.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(products).where(eq(products.id, id));
  }
}
