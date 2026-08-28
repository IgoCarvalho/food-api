import { createRoute } from "@hono/zod-openapi";
import { requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import {
  createOrderBodySchema,
  createOrderResponseSchema,
  errorSchema,
} from "../schemas";

const route = createRoute({
  method: "post",
  path: "/",
  tags: ["Orders"],
  summary: "Create order",
  description:
    "Creates an order for the authenticated customer. The total is calculated from the active products plus the restaurant delivery fee.",
  operationId: "createOrder",
  middleware: [requireAuth] as const,
  security: [{ CookieAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": { schema: createOrderBodySchema },
      },
      description: "Order data.",
      required: true,
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: createOrderResponseSchema,
        },
      },
      description: "Order created.",
    },
    400: {
      description: "A product is not available for ordering.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
    404: {
      description: "Restaurant or product not found.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const createOrderRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const createOrder = c.var.container.get("createOrderUseCase");

    const body = c.req.valid("json");
    const { userId } = c.var.user;

    const result = await createOrder.execute({
      customerId: userId,
      restaurantId: body.restaurantId,
      deliveryAddress: body.deliveryAddress,
      notes: body.notes,
      paymentMethod: body.paymentMethod,
      items: body.items,
    });

    return c.json(result, 201);
  },
});
