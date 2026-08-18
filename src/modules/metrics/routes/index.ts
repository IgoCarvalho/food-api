import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { getDailyRevenueInPeriodRoute } from "./get-daily-revenue-in-period";
import { getDayOrdersAmountRoute } from "./get-day-orders-amount";
import { getMonthCanceledOrdersAmountRoute } from "./get-month-canceled-orders-amount";
import { getMonthOrdersAmountRoute } from "./get-month-orders-amount";
import { getMonthRevenueRoute } from "./get-month-revenue";
import { getPopularProductsRoute } from "./get-popular-products";

const routes = new OpenAPIHono<AppEnv>();

routes.openapiRoutes([
  getDailyRevenueInPeriodRoute,
  getDayOrdersAmountRoute,
  getMonthCanceledOrdersAmountRoute,
  getMonthOrdersAmountRoute,
  getMonthRevenueRoute,
  getPopularProductsRoute,
] as const);

export { routes };
