import { z } from "@hono/zod-openapi";
import { orderStatus } from "@/shared/database/schema/orders";

export const orderStatusSchema = z.enum(orderStatus).openapi("OrderStatus");

export const orderIdParamsSchema = z.object({
  orderId: z.string().openapi({
    description: "Order identifier.",
    example: "cm5x2e1qk0000n8f5q3z1x2y4",
  }),
});

export const listOrdersQuerySchema = z.object({
  customerName: z.string().optional().openapi({
    description: "Filter orders by customer name (partial match).",
    example: "John",
  }),
  orderId: z.string().optional().openapi({
    description: "Filter orders by id (partial match).",
    example: "cm5x2e1qk0000n8f5q3z1x2y4",
  }),
  status: orderStatusSchema.optional().openapi({
    description: "Filter orders by status.",
    example: "pending",
  }),
  page: z.coerce.number().int().min(1).default(1).openapi({
    description: "Page number (10 orders per page).",
    example: 1,
  }),
});

export const orderListItemSchema = z
  .object({
    orderId: z.string().openapi({
      description: "Order identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    createdAt: z.string().openapi({
      description: "Order creation date.",
      example: "2026-08-12T12:00:00.000Z",
    }),
    status: orderStatusSchema,
    total: z.number().int().openapi({
      description: "Order total in cents.",
      example: 4500,
    }),
    customerName: z.string().openapi({
      description: "Customer full name.",
      example: "John Doe",
    }),
  })
  .openapi("OrderListItem");

export const listOrdersMetaSchema = z
  .object({
    page: z.number().int().openapi({ example: 1 }),
    nextPage: z.number().int().nullable().openapi({
      description: "Next page number, or null when there are no more pages.",
      example: 2,
    }),
    pageSize: z.number().int().openapi({
      description: "Number of orders in the current page.",
      example: 10,
    }),
    perPage: z.number().int().openapi({
      description: "Maximum number of orders per page.",
      example: 10,
    }),
    totalCount: z.number().int().openapi({
      description: "Total number of orders matching the filters.",
      example: 23,
    }),
  })
  .openapi("ListOrdersMeta");

export const listOrdersResponseSchema = z
  .object({
    data: z.array(orderListItemSchema),
    meta: listOrdersMetaSchema,
  })
  .openapi("ListOrdersResponse");

export const orderCustomerSchema = z
  .object({
    fullname: z.string().openapi({
      example: "John Doe",
    }),
    phone: z.string().nullable().openapi({
      example: "+5511999999999",
    }),
    email: z.string().nullable().openapi({
      example: "john@example.com",
    }),
  })
  .nullable()
  .openapi("OrderCustomer");

export const orderItemSchema = z
  .object({
    id: z.string().openapi({
      description: "Order item identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y5",
    }),
    priceInCents: z.number().int().openapi({
      description: "Unit price in cents at purchase time.",
      example: 1500,
    }),
    quantity: z.number().int().openapi({
      example: 2,
    }),
    product: z
      .object({
        name: z.string().openapi({
          example: "Pepperoni Pizza",
        }),
      })
      .nullable()
      .openapi("OrderItemProduct"),
  })
  .openapi("OrderItem");

export const orderDetailsSchema = z
  .object({
    id: z.string().openapi({
      description: "Order identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    status: orderStatusSchema,
    totalInCents: z.number().int().openapi({
      description: "Order total in cents.",
      example: 4500,
    }),
    deliveryAddress: z.string().nullable().openapi({
      description: "Delivery address.",
      example: "Av. Paulista, 1000 - São Paulo",
    }),
    notes: z.string().nullable().openapi({
      description: "Optional order notes.",
      example: "Sem cebola, por favor.",
    }),
    paymentMethod: z.string().nullable().openapi({
      description: "Payment method.",
      example: "card",
    }),
    createdAt: z.string().openapi({
      example: "2026-08-12T12:00:00.000Z",
    }),
    customer: orderCustomerSchema,
    orderItems: z.array(orderItemSchema),
  })
  .openapi("OrderDetails");

export const getOrderDetailsResponseSchema = z
  .object({
    order: orderDetailsSchema,
  })
  .openapi("GetOrderDetailsResponse");

export const createOrderBodySchema = z
  .object({
    restaurantId: z.string().openapi({
      description: "Restaurant identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    deliveryAddress: z.string().optional().openapi({
      description: "Delivery address.",
      example: "Av. Paulista, 1000 - São Paulo",
    }),
    notes: z.string().optional().openapi({
      description: "Optional order notes.",
      example: "Sem cebola, por favor.",
    }),
    paymentMethod: z.string().optional().openapi({
      description: "Payment method.",
      example: "card",
    }),
    items: z
      .array(
        z.object({
          productId: z.string().openapi({
            description: "Product identifier.",
            example: "cm5x2e1qk0000n8f5q3z1x2y4",
          }),
          quantity: z.number().int().positive().openapi({
            description: "Quantity of the product.",
            example: 2,
          }),
        })
      )
      .min(1)
      .openapi({
        description: "Order items.",
      }),
  })
  .openapi("CreateOrderBody");

export const createdOrderSchema = z
  .object({
    id: z.string().openapi({
      description: "Order identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    status: orderStatusSchema,
    totalInCents: z.number().int().openapi({
      description: "Order total in cents (items + delivery fee).",
      example: 4500,
    }),
    createdAt: z.string().openapi({
      example: "2026-08-12T12:00:00.000Z",
    }),
  })
  .openapi("CreatedOrder");

export const createOrderResponseSchema = z
  .object({
    order: createdOrderSchema,
  })
  .openapi("CreateOrderResponse");

export const myOrderListItemSchema = z
  .object({
    orderId: z.string().openapi({
      description: "Order identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    status: orderStatusSchema,
    totalInCents: z.number().int().openapi({
      description: "Order total in cents.",
      example: 4500,
    }),
    createdAt: z.string().openapi({
      example: "2026-08-12T12:00:00.000Z",
    }),
    restaurantName: z.string().openapi({
      description: "Restaurant name.",
      example: "Food Store",
    }),
  })
  .openapi("MyOrderListItem");

export const myOrdersResponseSchema = z
  .object({
    orders: z.array(myOrderListItemSchema),
  })
  .openapi("MyOrdersResponse");

export const errorSchema = z
  .object({
    message: z.string(),
  })
  .openapi("OrderErrorResponse");
