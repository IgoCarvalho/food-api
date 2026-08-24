import { z } from "@hono/zod-openapi";

export const productSchema = z
  .object({
    id: z.string().openapi({
      description: "Product identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    name: z.string().openapi({
      description: "Product name.",
      example: "Pepperoni Pizza",
    }),
    description: z.string().nullable().openapi({
      description: "Product description.",
      example: "Pizza de calabresa e queijo.",
    }),
    priceInCents: z.number().int().openapi({
      description: "Product price in cents.",
      example: 4500,
    }),
    imageUrl: z.string().nullable().openapi({
      description: "Product image URL.",
      example: "https://example.com/pizza.png",
    }),
    category: z.string().nullable().openapi({
      description: "Product category.",
      example: "Pizzas",
    }),
    active: z.boolean().openapi({
      description: "Whether the product is available for ordering.",
      example: true,
    }),
    restaurantId: z.string().openapi({
      description: "Restaurant identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    createdAt: z.string().openapi({
      description: "Product creation date.",
      example: "2026-08-12T12:00:00.000Z",
    }),
    updatedAt: z.string().openapi({
      description: "Product last update date.",
      example: "2026-08-12T12:00:00.000Z",
    }),
  })
  .openapi("Product");

export const productIdParamsSchema = z.object({
  productId: z.string().openapi({
    description: "Product identifier.",
    example: "cm5x2e1qk0000n8f5q3z1x2y4",
  }),
});

export const createProductBodySchema = z
  .object({
    name: z.string().min(1).openapi({
      description: "Product name.",
      example: "Pepperoni Pizza",
    }),
    description: z.string().optional().openapi({
      description: "Product description.",
      example: "Pizza de calabresa e queijo.",
    }),
    priceInCents: z.number().int().nonnegative().openapi({
      description: "Product price in cents.",
      example: 4500,
    }),
    imageUrl: z.string().url().optional().openapi({
      description: "Product image URL.",
      example: "https://example.com/pizza.png",
    }),
    category: z.string().optional().openapi({
      description: "Product category.",
      example: "Pizzas",
    }),
    active: z.boolean().optional().openapi({
      description: "Whether the product is available for ordering.",
      example: true,
    }),
  })
  .openapi("CreateProductBody");

export const updateProductBodySchema = z
  .object({
    name: z.string().min(1).optional().openapi({
      description: "Product name.",
      example: "Pepperoni Pizza",
    }),
    description: z.string().nullable().optional().openapi({
      description: "Product description.",
      example: "Pizza de calabresa e queijo.",
    }),
    priceInCents: z.number().int().nonnegative().optional().openapi({
      description: "Product price in cents.",
      example: 4500,
    }),
    imageUrl: z.string().url().nullable().optional().openapi({
      description: "Product image URL.",
      example: "https://example.com/pizza.png",
    }),
    category: z.string().nullable().optional().openapi({
      description: "Product category.",
      example: "Pizzas",
    }),
    active: z.boolean().optional().openapi({
      description: "Whether the product is available for ordering.",
      example: true,
    }),
  })
  .openapi("UpdateProductBody");

export const getProductResponseSchema = z
  .object({
    product: productSchema,
  })
  .openapi("GetProductResponse");

export const listProductsResponseSchema = z
  .object({
    products: z.array(productSchema),
  })
  .openapi("ListProductsResponse");

export const errorSchema = z
  .object({
    message: z.string(),
  })
  .openapi("ProductErrorResponse");
