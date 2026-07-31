import Elysia, { t } from "elysia";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { OrderNotProcessingError } from "@/errors/order-not-processing-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { DispatchOrderUseCase } from "@/use-cases/dispatch-order";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const dispatchOrder = new Elysia()
  .use(authPlugin)
  .onError({ as: "scoped" }, ({ error, status }) => {
    if (error instanceof OrderNotFoundError) {
      return status(404, error.message);
    }

    if (error instanceof OrderNotProcessingError) {
      return status(400, error.message);
    }
  })
  .patch(
    "/orders/:orderId/dispatch",
    async ({ getCurrentUser, params }) => {
      const { orderId } = params;
      const { restaurantId } = await getCurrentUser();

      await new DispatchOrderUseCase().execute({ orderId, restaurantId });
    },
    {
      params: paramsSchema,
    }
  );
