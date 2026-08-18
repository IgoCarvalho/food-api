import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const dayOrdersAmountResponse = z
  .object({
    amount: z.number().openapi({
      description: "Number of orders placed today.",
      example: 12,
    }),
    diffFromYesterday: z.number().openapi({
      description: "Percentage difference from yesterday.",
      example: -15.5,
    }),
  })
  .openapi("GetDayOrdersAmountResponse");

const route = createRoute({
  method: "get",
  path: "/day-orders-amount",
  tags: ["Metrics"],
  summary: "Get day orders amount",
  description:
    "Returns the number of orders placed today and the percentage difference from yesterday for the manager's restaurant.",
  operationId: "getDayOrdersAmount",
  middleware: [requireAuth, managerOnly] as const,
  responses: {
    200: {
      content: { "application/json": { schema: dayOrdersAmountResponse } },
      description: "Day orders amount.",
    },
  },
});

export const getDayOrdersAmountRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;
    const getDayOrdersAmount = c.var.container.get("getDayOrdersAmountUseCase");

    const dayOrdersAmount = await getDayOrdersAmount.execute({ restaurantId });

    return c.json(dayOrdersAmount, 200);
  },
});
