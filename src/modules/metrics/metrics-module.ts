import type { Module, SpecMap } from "@inferdi/inferdi";
import type { ProductsModule } from "../products";
import { GetDailyRevenueInPeriodUseCase } from "./use-cases/get-daily-revenue-in-period";
import { GetDayOrdersAmountUseCase } from "./use-cases/get-day-orders-amount";
import { GetMonthCanceledOrdersAmountUseCase } from "./use-cases/get-month-canceled-orders-amount";
import { GetMonthOrdersAmountUseCase } from "./use-cases/get-month-orders-amount";
import { GetMonthRevenueUseCase } from "./use-cases/get-month-revenue";
import { GetPopularProductsUseCase } from "./use-cases/get-popular-products";

type MetricsModuleIn = ProductsModule;

type MetricsModuleOut = SpecMap<{
  getDailyRevenueInPeriodUseCase: GetDailyRevenueInPeriodUseCase;
  getDayOrdersAmountUseCase: GetDayOrdersAmountUseCase;
  getMonthCanceledOrdersAmountUseCase: GetMonthCanceledOrdersAmountUseCase;
  getMonthOrdersAmountUseCase: GetMonthOrdersAmountUseCase;
  getMonthRevenueUseCase: GetMonthRevenueUseCase;
  getPopularProductsUseCase: GetPopularProductsUseCase;
}>;

export type MetricsModule = MetricsModuleIn & MetricsModuleOut;

export const metricsModule: Module<MetricsModuleIn, MetricsModuleOut> = (c) =>
  c
    .registerClass(
      "getDailyRevenueInPeriodUseCase",
      GetDailyRevenueInPeriodUseCase,
      ["ordersRepository"]
    )
    .registerClass("getDayOrdersAmountUseCase", GetDayOrdersAmountUseCase, [
      "ordersRepository",
    ])
    .registerClass(
      "getMonthCanceledOrdersAmountUseCase",
      GetMonthCanceledOrdersAmountUseCase,
      ["ordersRepository"]
    )
    .registerClass("getMonthOrdersAmountUseCase", GetMonthOrdersAmountUseCase, [
      "ordersRepository",
    ])
    .registerClass("getMonthRevenueUseCase", GetMonthRevenueUseCase, [
      "ordersRepository",
    ])
    .registerClass("getPopularProductsUseCase", GetPopularProductsUseCase, [
      "productsRepository",
    ]);
