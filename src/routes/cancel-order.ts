import Elysia, { t } from "elysia";
import { OrderNotCancellableError } from "@/errors/order-not-cancellable-error";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { CancelOrderUseCase } from "@/use-cases/cancel-order";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const cancelOrder = new Elysia()
  .use(authPlugin)
  .onError({ as: "scoped" }, ({ error, status }) => {
    if (error instanceof OrderNotFoundError) {
      return status(404, error.message);
    }

    if (error instanceof OrderNotCancellableError) {
      return status(400, error.message);
    }
  })
  .patch(
    "/orders/:orderId/cancel",
    async ({ getCurrentUser, params }) => {
      const { orderId } = params;
      const { restaurantId } = await getCurrentUser();

      await new CancelOrderUseCase().execute({ orderId, restaurantId });
    },
    {
      params: paramsSchema,
    }
  );
