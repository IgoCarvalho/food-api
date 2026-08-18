import {
  defineOpenAPIRoute,
  type OpenAPIRoute,
  type RouteConfig,
  type RouteConfigToEnv,
} from "@hono/zod-openapi";
import type { AppEnv } from "@/index";

export function defineAppRoute<
  R extends RouteConfig,
  const AddRoute extends boolean | undefined = undefined,
>(
  def: OpenAPIRoute<R, AppEnv & RouteConfigToEnv<R>, AddRoute>
): OpenAPIRoute<R, AppEnv & RouteConfigToEnv<R>, AddRoute> {
  return defineOpenAPIRoute<R, AppEnv & RouteConfigToEnv<R>, AddRoute>(def);
}
