import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const getMonthOrdersAmountResponse = z
  .object({
    amount: z.number().openapi({
      description: "Number of orders placed this month.",
      example: 120,
    }),
    diffFromLastMonth: z.number().openapi({
      description: "Percentage difference from last month.",
      example: 10,
    }),
  })
  .openapi("GetMonthOrdersAmountResponse");

const route = createRoute({
  method: "get",
  path: "/month-orders-amount",
  tags: ["Metrics"],
  summary: "Get month orders amount",
  description:
    "Returns the number of orders placed this month and the percentage difference from last month for the manager's restaurant.",
  operationId: "getMonthOrdersAmount",
  middleware: [requireAuth, managerOnly] as const,
  responses: {
    200: {
      content: {
        "application/json": { schema: getMonthOrdersAmountResponse },
      },
      description: "Month orders amount.",
    },
  },
});

export const getMonthOrdersAmountRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;
    const getMonthOrdersAmount = c.var.container.get(
      "getMonthOrdersAmountUseCase"
    );

    const monthOrdersAmount = await getMonthOrdersAmount.execute({
      restaurantId,
    });

    return c.json(monthOrdersAmount, 200);
  },
});
