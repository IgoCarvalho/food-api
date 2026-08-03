import Elysia, { t } from "elysia";
import { authPlugin } from "@/modules/auth";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import type { GetOrderDetailsUseCase } from "../use-cases/get-order-details";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const getOrderDetailsRoute = (getOrderDetails: GetOrderDetailsUseCase) =>
  new Elysia()
    .use(authPlugin)
    .onError({ as: "scoped" }, ({ error, status }) => {
      if (error instanceof OrderNotFoundError) {
        return status(404, { message: "Order not found" });
      }
    })
    .get(
      "/orders/:orderId",
      async ({ getCurrentUser, params }) => {
        const { orderId } = params;
        const { restaurantId } = await getCurrentUser();

        return getOrderDetails.execute({ orderId, restaurantId });
      },
      {
        params: paramsSchema,
      }
    );
