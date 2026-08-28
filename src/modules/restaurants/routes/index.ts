import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { getManagedRestaurantRoute } from "./get-managed-restaurant";
import { getRestaurantRoute } from "./get-restaurant";
import { getRestaurantMenuRoute } from "./get-restaurant-menu";
import { registerRestaurantRoute } from "./register-restaurant";
import { updateProfileRoute } from "./update-profile";

const routes = new OpenAPIHono<AppEnv>();

routes.openapiRoutes([
  getManagedRestaurantRoute,
  getRestaurantMenuRoute,
  getRestaurantRoute,
  registerRestaurantRoute,
  updateProfileRoute,
] as const);

export { routes };
