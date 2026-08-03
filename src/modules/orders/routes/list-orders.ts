import Elysia, { t } from "elysia";
import { authPlugin } from "@/modules/auth";
import { orderStatus } from "@/shared/database/schema/orders";
import type { ListOrdersUseCase } from "../use-cases/list-orders";

const querySchema = t.Partial(
  t.Object({
    customerName: t.String(),
    orderId: t.String(),
    status: t.UnionEnum(orderStatus, { default: undefined }),
    page: t.Numeric({ minimum: 1, default: 1 }),
  })
);

export const listOrdersRoute = (listOrders: ListOrdersUseCase) =>
  new Elysia().use(authPlugin).get(
    "/orders",
    async ({ getCurrentUser, query }) => {
      const { restaurantId } = await getCurrentUser();

      return listOrders.execute({
        restaurantId,
        ...query,
      });
    },
    {
      query: querySchema,
    }
  );
