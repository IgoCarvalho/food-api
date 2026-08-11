import { createRoute, defineOpenAPIRoute, z } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";

const bodySchema = z
  .object({
    fullname: z.string().min(3).openapi({
      example: "John Doe",
    }),
    username: z.string().min(3).openapi({
      example: "johnDoe",
      description: "Must be unique in the application.",
    }),
    password: z.string().min(6),
  })
  .openapi("CreateUser");

const route = createRoute({
  method: "post",
  path: "/accounts",
  request: {
    body: {
      content: {
        "application/json": { schema: bodySchema },
      },
      description: "Create Account",
    },
  },
  responses: {
    204: { description: "Account created" },
  },
});

export const createAccount = defineOpenAPIRoute<typeof route, AppEnv>({
  route,
  handler: async (c) => {
    const createAccount = c.var.container.get("createAccountUseCase");

    const { fullname, username, password } = c.req.valid("json");

    await createAccount.execute({
      fullname,
      password,
      username,
    });

    return c.body(null, 204);
  },
});
