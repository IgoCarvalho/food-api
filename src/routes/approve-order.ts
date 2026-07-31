import Elysia, { t } from "elysia";
import { OrderNotFoundError } from "@/errors/order-not-found-error";
import { OrderNotPendingError } from "@/errors/order-not-pending-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { ApproveOrderUseCase } from "@/use-cases/approve-order";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const approveOrder = new Elysia()
  .use(authPlugin)
  .onError({ as: "scoped" }, ({ error, status }) => {
    if (error instanceof OrderNotFoundError) {
      return status(404, error.message);
    }

    if (error instanceof OrderNotPendingError) {
      return status(400, error.message);
    }
  })
  .patch(
    "/orders/:orderId/approve",
    async ({ getCurrentUser, params }) => {
      const { orderId } = params;
      const { restaurantId } = await getCurrentUser();

      await new ApproveOrderUseCase().execute({ orderId, restaurantId });
    },
    {
      params: paramsSchema,
    }
  );
