import { and, count, desc, eq, like, sql } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import type { orderStatus } from "@/database/schema/orders";
import { UnauthorizedError } from "@/errors/unauthorized-error";

export interface ListOrdersParams {
  restaurantId?: string;
  customerName?: string;
  orderId?: string;
  status?: (typeof orderStatus)[number];
  page?: number;
}

export class ListOrdersUseCase {
  async execute({
    restaurantId,
    customerName,
    orderId,
    status,
    page = 1,
  }: ListOrdersParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const itemsPerPage = 10;
    const pageIndex = (page - 1) * itemsPerPage;

    const baseQuery = db
      .select({
        orderId: schema.orders.id,
        createdAt: schema.orders.createdAt,
        status: schema.orders.status,
        total: schema.orders.totalInCents,
        customerName: schema.users.name,
      })
      .from(schema.orders)
      .innerJoin(schema.users, eq(schema.users.id, schema.orders.customerId))
      .where(
        and(
          eq(schema.orders.restaurantId, restaurantId),
          orderId ? like(schema.orders.id, `%${orderId}%`) : undefined,
          status ? eq(schema.orders.status, status) : undefined,
          customerName
            ? like(schema.users.name, `%${customerName}%`)
            : undefined
        )
      );

    const [totalOrdersAmount, orders] = await Promise.all([
      db.select({ count: count() }).from(baseQuery.as("baseQuery")),
      db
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
      data: orders,
      meta: {
        page,
        nextPage,
        pageSize: orders.length,
        perPage: itemsPerPage,
        totalCount: totalOrders,
      },
    };
  }
}
