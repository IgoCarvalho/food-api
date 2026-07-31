import Elysia, { t } from "elysia";
import { orderStatus } from "@/database/schema/orders";
import { authPlugin } from "@/plugins/auth-plugin";
import { ListOrdersUseCase } from "@/use-cases/list-orders";

const querySchema = t.Partial(
  t.Object({
    customerName: t.String(),
    orderId: t.String(),
    status: t.UnionEnum(orderStatus, { default: undefined }),
    page: t.Numeric({ minimum: 1, default: 1 }),
  })
);

export const listOrders = new Elysia().use(authPlugin).get(
  "/orders",
  async ({ getCurrentUser, query }) => {
    const { restaurantId } = await getCurrentUser();

    return new ListOrdersUseCase().execute({
      restaurantId,
      ...query,
    });
  },
  {
    query: querySchema,
  }
);
