import {
  createRoute,
  defineOpenAPIRoute,
  type RouteConfigToEnv,
  z,
} from "@hono/zod-openapi";
import type { AppEnv } from "@/index";

const bodySchema = z
  .object({
    fullname: z.string().min(3).openapi({
      description: "Full name of the user.",
      example: "John Doe",
    }),
    username: z.string().min(3).openapi({
      description: "Must be unique in the application.",
      example: "johnDoe",
    }),
    password: z.string().min(6).openapi({
      description: "Account password (at least 6 characters).",
      example: "s3cret-password",
      format: "password",
    }),
  })
  .openapi("CreateUser");

const errorSchema = z
  .object({
    message: z.string().openapi({
      example: "Unauthorized.",
    }),
  })
  .openapi("CreateAccountErrorResponse");

const route = createRoute({
  method: "post",
  path: "/accounts",
  tags: ["accounts"],
  summary: "Create account",
  description:
    "Creates a new customer account with an unique username and a hashed password.",
  operationId: "createAccount",
  request: {
    body: {
      content: {
        "application/json": { schema: bodySchema },
      },
      description: "Account data.",
      required: true,
    },
  },
  responses: {
    204: {
      description: "Account created.",
    },
    401: {
      description: "Username already in use.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const createAccount = defineOpenAPIRoute<
  typeof route,
  AppEnv & RouteConfigToEnv<typeof route>
>({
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
