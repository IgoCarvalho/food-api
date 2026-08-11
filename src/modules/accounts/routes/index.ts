import { OpenAPIHono } from "@hono/zod-openapi";
import { createAccount } from "./create-account";

const routes = new OpenAPIHono();

routes.openapiRoutes([createAccount] as const);

export { routes };
