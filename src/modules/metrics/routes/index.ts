import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";

const routes = new OpenAPIHono<AppEnv>();

export { routes };
