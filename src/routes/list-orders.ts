import { and, count, desc, eq, ilike, sql } from "drizzle-orm";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { orderStatusEnum } from "@/database/schema/orders";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

const querySchema = t.Partial(
  t.Object({
    customerName: t.String(),
    orderId: t.String(),
    status: t.UnionEnum(orderStatusEnum.enumValues, { default: undefined }),
    page: t.Numeric({ minimum: 1, default: 1 }),
  })
);

export const listOrders = new Elysia().use(authPlugin).get(
  "/orders",
  async ({ getCurrentUser, query }) => {
    const { customerName, orderId, status, page = 1 } = query;

    const itemsPerPage = 10;
    const pageIndex = (page - 1) * itemsPerPage;

    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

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
          orderId ? ilike(schema.orders.id, `%${orderId}%`) : undefined,
          status ? eq(schema.orders.status, status) : undefined,
          customerName
            ? ilike(schema.users.name, `%${customerName}%`)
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
  },
  {
    query: querySchema,
  }
);
