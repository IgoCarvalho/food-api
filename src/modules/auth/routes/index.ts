import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { login } from "./login";
import { refresh } from "./refresh";
import { signOut } from "./sign-out";

const routes = new OpenAPIHono<AppEnv>();

routes.openapiRoutes([login, refresh, signOut] as const);

export { routes };
