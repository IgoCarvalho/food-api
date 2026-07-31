import Elysia, { t } from "elysia";
import { OrderNotDeliveringError } from "@/errors/order-not-delivering-error";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { DeliverOrderUseCase } from "@/use-cases/deliver-order";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const deliverOrder = new Elysia()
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

      await new DeliverOrderUseCase().execute({ orderId, restaurantId });
    },
    {
      params: paramsSchema,
    }
  );
