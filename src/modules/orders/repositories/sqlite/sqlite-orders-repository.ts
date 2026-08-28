import { createId } from "@paralleldrive/cuid2";
import { and, count, desc, eq, gte, like, lte, sql } from "drizzle-orm";
import type { AppDb } from "@/shared/database/client";
import { orderItems } from "@/shared/database/schema/order-items";
import { orders } from "@/shared/database/schema/orders";
import { restaurants } from "@/shared/database/schema/restaurants";
import { users } from "@/shared/database/schema/users";
import type {
  CreateOrderData,
  FindOrdersByPeriodParams,
  ListOrdersParams,
  ListOrdersResult,
  MyOrderListItem,
  OrderDetails,
  OrderRow,
  OrderStatus,
  OrdersRepository,
} from "../orders-repository";

export class SqliteOrdersRepository implements OrdersRepository {
  constructor(private readonly db: AppDb) {}

  async findById(
    orderId: string,
    restaurantId: string
  ): Promise<OrderRow | null> {
    const order = await this.db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.restaurantId, restaurantId)),
    });

    return order ?? null;
  }

  async findByIdAndCustomerId(
    orderId: string,
    customerId: string
  ): Promise<OrderRow | null> {
    const order = await this.db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.customerId, customerId)),
    });

    return order ?? null;
  }

  async updateStatus(
    orderId: string,
    restaurantId: string,
    status: OrderStatus
  ): Promise<void> {
    await this.db
      .update(orders)
      .set({ status })
      .where(
        and(eq(orders.id, orderId), eq(orders.restaurantId, restaurantId))
      );
  }

  async updateStatusByCustomer(
    orderId: string,
    customerId: string,
    status: OrderStatus
  ): Promise<void> {
    await this.db
      .update(orders)
      .set({ status })
      .where(and(eq(orders.id, orderId), eq(orders.customerId, customerId)));
  }

  async list(params: ListOrdersParams): Promise<ListOrdersResult> {
    const { restaurantId, customerName, orderId, status, page } = params;
    const itemsPerPage = 10;
    const pageIndex = (page - 1) * itemsPerPage;

    const baseQuery = this.db
      .select({
        orderId: orders.id,
        createdAt: orders.createdAt,
        status: orders.status,
        total: orders.totalInCents,
        customerName: users.fullname,
      })
      .from(orders)
      .innerJoin(users, eq(users.id, orders.customerId))
      .where(
        and(
          eq(orders.restaurantId, restaurantId),
          orderId ? like(orders.id, `%${orderId}%`) : undefined,
          status ? eq(orders.status, status) : undefined,
          customerName ? like(users.fullname, `%${customerName}%`) : undefined
        )
      );

    const [totalOrdersAmount, ordersResult] = await Promise.all([
      this.db.select({ count: count() }).from(baseQuery.as("baseQuery")),
      this.db
        .select()
        .from(baseQuery.as("baseQuery"))
        .limit(itemsPerPage)
        .offset(pageIndex)
        .orderBy((fields) => [
          sql`CASE ${fields.status}
                WHEN 'pending' THEN 1
                WHEN 'processing' THEN 2
                WHEN 'delivering' THEN 3
                WHEN 'delivered' THEN 4
                WHEN 'canceled' THEN 99
                ELSE 100
              END`,
          desc(fields.createdAt),
        ]),
    ]);

    const totalOrders = totalOrdersAmount[0]?.count || 0;
    const nextPage = totalOrders > pageIndex + itemsPerPage ? page + 1 : null;

    return {
      data: ordersResult,
      meta: {
        page,
        nextPage,
        pageSize: ordersResult.length,
        perPage: itemsPerPage,
        totalCount: totalOrders,
      },
    };
  }

  async getOrderDetails(
    orderId: string,
    restaurantId: string
  ): Promise<OrderDetails | null> {
    const order = await this.db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.restaurantId, restaurantId)),
      columns: {
        id: true,
        status: true,
        totalInCents: true,
        deliveryAddress: true,
        notes: true,
        paymentMethod: true,
        createdAt: true,
      },
      with: {
        customer: {
          columns: {
            fullname: true,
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

    return order ?? null;
  }

  async findByPeriod(params: FindOrdersByPeriodParams): Promise<OrderRow[]> {
    const { restaurantId, from, to, status } = params;

    return await this.db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.restaurantId, restaurantId),
          gte(orders.createdAt, from),
          to ? lte(orders.createdAt, to) : undefined,
          status ? eq(orders.status, status) : undefined
        )
      );
  }

  async findManyByCustomerId(customerId: string): Promise<MyOrderListItem[]> {
    return await this.db
      .select({
        orderId: orders.id,
        status: orders.status,
        totalInCents: orders.totalInCents,
        createdAt: orders.createdAt,
        restaurantName: restaurants.name,
      })
      .from(orders)
      .innerJoin(restaurants, eq(orders.restaurantId, restaurants.id))
      .where(eq(orders.customerId, customerId))
      .orderBy(desc(orders.createdAt));
  }

  async create(data: CreateOrderData): Promise<OrderRow> {
    const {
      customerId,
      restaurantId,
      totalInCents,
      deliveryAddress,
      notes,
      paymentMethod,
      items,
    } = data;

    const id = createId();

    const [[createdOrder]] = await this.db.batch([
      this.db
        .insert(orders)
        .values({
          id,
          customerId,
          restaurantId,
          totalInCents,
          deliveryAddress,
          notes,
          paymentMethod,
          status: "pending",
        })
        .returning(),
      this.db.insert(orderItems).values(
        items.map((item) => ({
          orderId: id,
          productId: item.productId,
          priceInCents: item.priceInCents,
          quantity: item.quantity,
        }))
      ),
    ]);

    if (!createdOrder) {
      throw new Error("Failed to create order.");
    }

    return createdOrder;
  }
}
