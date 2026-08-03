import Elysia from "elysia";
import { approveOrderRoute } from "./routes/approve-order";
import { cancelOrderRoute } from "./routes/cancel-order";
import { deliverOrderRoute } from "./routes/deliver-order";
import { dispatchOrderRoute } from "./routes/dispatch-order";
import { getOrderDetailsRoute } from "./routes/get-order-details";
import { listOrdersRoute } from "./routes/list-orders";
import type { ApproveOrderUseCase } from "./use-cases/approve-order";
import type { CancelOrderUseCase } from "./use-cases/cancel-order";
import type { DeliverOrderUseCase } from "./use-cases/deliver-order";
import type { DispatchOrderUseCase } from "./use-cases/dispatch-order";
import type { GetOrderDetailsUseCase } from "./use-cases/get-order-details";
import type { ListOrdersUseCase } from "./use-cases/list-orders";

export type {
  FindOrdersByPeriodParams,
  ListOrdersParams,
  ListOrdersResult,
  OrderDetails,
  OrderListItem,
  OrderRow,
  OrderStatus,
  OrdersRepository,
} from "./repositories/orders-repository";

export interface OrdersModuleDeps {
  listOrders: ListOrdersUseCase;
  getOrderDetails: GetOrderDetailsUseCase;
  approveOrder: ApproveOrderUseCase;
  cancelOrder: CancelOrderUseCase;
  deliverOrder: DeliverOrderUseCase;
  dispatchOrder: DispatchOrderUseCase;
}

export const ordersModule = ({
  listOrders,
  getOrderDetails,
  approveOrder,
  cancelOrder,
  deliverOrder,
  dispatchOrder,
}: OrdersModuleDeps) =>
  new Elysia()
    .use(listOrdersRoute(listOrders))
    .use(getOrderDetailsRoute(getOrderDetails))
    .use(approveOrderRoute(approveOrder))
    .use(cancelOrderRoute(cancelOrder))
    .use(deliverOrderRoute(deliverOrder))
    .use(dispatchOrderRoute(dispatchOrder));
