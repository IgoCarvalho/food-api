import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const querySchema = z.object({
  from: z
    .string()
    .optional()
    .openapi({
      param: {
        name: "from",
        in: "query",
      },
      description: "Period start date (YYYY-MM-DD).",
      example: "2026-08-05",
    }),
  to: z
    .string()
    .optional()
    .openapi({
      param: {
        name: "to",
        in: "query",
      },
      description: "Period end date (YYYY-MM-DD).",
      example: "2026-08-12",
    }),
});

const responseSchema = z
  .object({
    revenuePerDay: z.array(
      z.object({
        date: z.string().openapi({
          description: "Day of the period.",
          example: "2026-08-12",
        }),
        revenue: z.number().optional().openapi({
          description: "Revenue in cents for the day.",
          example: 12_500,
        }),
      })
    ),
  })
  .openapi("GetDailyRevenueInPeriodResponse");

const route = createRoute({
  method: "get",
  path: "/daily-revenue-in-period",
  tags: ["Metrics"],
  middleware: [requireAuth, managerOnly] as const,
  summary: "Get daily revenue in period",
  description:
    "Returns the daily revenue (in cents) within the given period (max 7 days) for the manager's restaurant.",
  operationId: "getDailyRevenueInPeriod",
  request: {
    query: querySchema,
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: responseSchema,
        },
      },
      description: "Daily revenue per day.",
    },
  },
});

export const getDailyRevenueInPeriodRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const getDailyRevenueInPeriod = c.var.container.get(
      "getDailyRevenueInPeriodUseCase"
    );

    const user = c.var.user;

    const { from, to } = c.req.valid("query");

    const { revenuePerDay } = await getDailyRevenueInPeriod.execute({
      restaurantId: user.restaurantId,
      from,
      to,
    });

    return c.json(
      {
        revenuePerDay,
      },
      200
    );
  },
});
