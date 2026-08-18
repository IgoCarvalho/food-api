import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const monthCanceledOrdersAmountResponse = z
  .object({
    amount: z.number().openapi({
      description: "Number of canceled orders this month.",
      example: 3,
    }),
    diffFromLastMonth: z.number().openapi({
      description: "Percentage difference from last month.",
      example: 25,
    }),
  })
  .openapi("GetMonthCanceledOrdersAmountResponse");

const route = createRoute({
  method: "get",
  path: "/month-canceled-orders-amount",
  tags: ["Metrics"],
  summary: "Get month canceled orders amount",
  description:
    "Returns the number of canceled orders this month and the percentage difference from last month for the manager's restaurant.",
  operationId: "getMonthCanceledOrdersAmount",
  middleware: [requireAuth, managerOnly] as const,
  responses: {
    200: {
      content: {
        "application/json": { schema: monthCanceledOrdersAmountResponse },
      },
      description: "Month canceled orders amount.",
    },
  },
});

export const getMonthCanceledOrdersAmountRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;
    const getMonthCanceledOrdersAmount = c.var.container.get(
      "getMonthCanceledOrdersAmountUseCase"
    );

    const monthCanceledOrders = await getMonthCanceledOrdersAmount.execute({
      restaurantId,
    });

    return c.json(monthCanceledOrders, 200);
  },
});
