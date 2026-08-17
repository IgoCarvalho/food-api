import type { Module, SpecMap } from "@inferdi/inferdi";
import type { AuthModule } from "../auth";
import type { OrdersRepository } from "./repositories/orders-repository";
import { SqliteOrdersRepository } from "./repositories/sqlite/sqlite-orders-repository";
import { ApproveOrderUseCase } from "./use-cases/approve-order";
import { CancelOrderUseCase } from "./use-cases/cancel-order";
import { DeliverOrderUseCase } from "./use-cases/deliver-order";
import { DispatchOrderUseCase } from "./use-cases/dispatch-order";
import { GetOrderDetailsUseCase } from "./use-cases/get-order-details";
import { ListOrdersUseCase } from "./use-cases/list-orders";

type OrdersModuleIn = AuthModule;

type OrdersModuleOut = SpecMap<{
  ordersRepository: OrdersRepository;
  approveOrderUseCase: ApproveOrderUseCase;
  cancelOrderUseCase: CancelOrderUseCase;
  deliverOrderUseCase: DeliverOrderUseCase;
  dispatchOrderUseCase: DispatchOrderUseCase;
  getOrderDetailsUseCase: GetOrderDetailsUseCase;
  listOrdersUseCase: ListOrdersUseCase;
}>;

export type OrdersModule = OrdersModuleIn & OrdersModuleOut;

export const ordersModule: Module<OrdersModuleIn, OrdersModuleOut> = (c) =>
  c
    .registerClass("ordersRepository", SqliteOrdersRepository, ["db"])
    .registerClass("approveOrderUseCase", ApproveOrderUseCase, [
      "ordersRepository",
    ])
    .registerClass("cancelOrderUseCase", CancelOrderUseCase, [
      "ordersRepository",
    ])
    .registerClass("deliverOrderUseCase", DeliverOrderUseCase, [
      "ordersRepository",
    ])
    .registerClass("dispatchOrderUseCase", DispatchOrderUseCase, [
      "ordersRepository",
    ])
    .registerClass("getOrderDetailsUseCase", GetOrderDetailsUseCase, [
      "ordersRepository",
    ])
    .registerClass("listOrdersUseCase", ListOrdersUseCase, [
      "ordersRepository",
    ]);
