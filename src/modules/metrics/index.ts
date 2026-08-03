import Elysia from "elysia";
import { getDailyRevenueInPeriodRoute } from "./routes/get-daily-revenue-in-period";
import { getDayOrdersAmountRoute } from "./routes/get-day-orders-amount";
import { getMonthCanceledOrdersAmountRoute } from "./routes/get-month-canceled-orders-amount";
import { getMonthOrdersAmountRoute } from "./routes/get-month-orders-amount";
import { getMonthRevenueRoute } from "./routes/get-month-revenue";
import { getPopularProductsRoute } from "./routes/get-popular-products";
import type { GetDailyRevenueInPeriodUseCase } from "./use-cases/get-daily-revenue-in-period";
import type { GetDayOrdersAmountUseCase } from "./use-cases/get-day-orders-amount";
import type { GetMonthCanceledOrdersAmountUseCase } from "./use-cases/get-month-canceled-orders-amount";
import type { GetMonthOrdersAmountUseCase } from "./use-cases/get-month-orders-amount";
import type { GetMonthRevenueUseCase } from "./use-cases/get-month-revenue";
import type { GetPopularProductsUseCase } from "./use-cases/get-popular-products";

export interface MetricsModuleDeps {
  getDailyRevenueInPeriod: GetDailyRevenueInPeriodUseCase;
  getDayOrdersAmount: GetDayOrdersAmountUseCase;
  getMonthCanceledOrdersAmount: GetMonthCanceledOrdersAmountUseCase;
  getMonthOrdersAmount: GetMonthOrdersAmountUseCase;
  getMonthRevenue: GetMonthRevenueUseCase;
  getPopularProducts: GetPopularProductsUseCase;
}

export const metricsModule = ({
  getDailyRevenueInPeriod,
  getDayOrdersAmount,
  getMonthCanceledOrdersAmount,
  getMonthOrdersAmount,
  getMonthRevenue,
  getPopularProducts,
}: MetricsModuleDeps) =>
  new Elysia()
    .use(getDailyRevenueInPeriodRoute(getDailyRevenueInPeriod))
    .use(getDayOrdersAmountRoute(getDayOrdersAmount))
    .use(getMonthCanceledOrdersAmountRoute(getMonthCanceledOrdersAmount))
    .use(getMonthOrdersAmountRoute(getMonthOrdersAmount))
    .use(getMonthRevenueRoute(getMonthRevenue))
    .use(getPopularProductsRoute(getPopularProducts));
