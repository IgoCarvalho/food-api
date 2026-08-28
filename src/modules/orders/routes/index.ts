import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { approveOrderRoute } from "./approve-order";
import { cancelOrderRoute } from "./cancel-order";
import { createOrderRoute } from "./create-order";
import { deliverOrderRoute } from "./deliver-order";
import { dispatchOrderRoute } from "./dispatch-order";
import { getOrderDetailsRoute } from "./get-order-details";
import { listMyOrdersRoute } from "./list-my-orders";
import { listOrdersRoute } from "./list-orders";

const routes = new OpenAPIHono<AppEnv>();

routes.openapiRoutes([
  createOrderRoute,
  listMyOrdersRoute,
  listOrdersRoute,
  getOrderDetailsRoute,
  approveOrderRoute,
  cancelOrderRoute,
  dispatchOrderRoute,
  deliverOrderRoute,
] as const);

export { routes };
