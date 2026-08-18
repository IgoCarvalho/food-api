import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const getMonthRevenueResponse = z
  .object({
    amount: z.number().openapi({
      description: "Revenue in cents this month.",
      example: 250_000,
    }),
    diffFromLastMonth: z.number().openapi({
      description: "Percentage difference from last month.",
      example: 8.5,
    }),
  })
  .openapi("GetMonthRevenueResponse");

const route = createRoute({
  method: "get",
  path: "/month-revenue",
  tags: ["Metrics"],
  summary: "Get month revenue",
  description:
    "Returns the revenue (in cents) of this month and the percentage difference from last month for the manager's restaurant.",
  operationId: "getMonthRevenue",
  middleware: [requireAuth, managerOnly] as const,
  responses: {
    200: {
      content: {
        "application/json": { schema: getMonthRevenueResponse },
      },
      description: "Month revenue.",
    },
  },
});

export const getMonthRevenueRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;
    const getMonthRevenue = c.var.container.get("getMonthRevenueUseCase");

    const monthRevenue = await getMonthRevenue.execute({
      restaurantId,
    });

    return c.json(monthRevenue, 200);
  },
});
