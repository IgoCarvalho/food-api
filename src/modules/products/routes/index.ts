import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { createProductRoute } from "./create-product";
import { deleteProductRoute } from "./delete-product";
import { getProductRoute } from "./get-product";
import { listProductsRoute } from "./list-products";
import { updateProductRoute } from "./update-product";

const routes = new OpenAPIHono<AppEnv>();

routes.openapiRoutes([
  createProductRoute,
  listProductsRoute,
  getProductRoute,
  updateProductRoute,
  deleteProductRoute,
] as const);

export { routes };
