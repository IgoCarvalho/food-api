import Elysia, { t } from "elysia";
import { authPlugin } from "@/modules/auth";
import { OrderNotDeliveringError } from "../errors/order-not-delivering-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import type { DeliverOrderUseCase } from "../use-cases/deliver-order";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const deliverOrderRoute = (deliverOrder: DeliverOrderUseCase) =>
  new Elysia()
    .use(authPlugin)
    .onError({ as: "scoped" }, ({ error, status }) => {
      if (error instanceof OrderNotFoundError) {
        return status(404, error.message);
      }

      if (error instanceof OrderNotDeliveringError) {
        return status(400, error.message);
      }
    })
    .patch(
      "/orders/:orderId/deliver",
      async ({ getCurrentUser, params }) => {
        const { orderId } = params;
        const { restaurantId } = await getCurrentUser();

        await deliverOrder.execute({ orderId, restaurantId });
      },
      {
        params: paramsSchema,
      }
    );
