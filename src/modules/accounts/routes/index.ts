import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { createAccount } from "./create-account";
import { getProfile } from "./get-profile";

const routes = new OpenAPIHono<AppEnv>();

routes.openapiRoutes([createAccount, getProfile] as const);

export { routes };
