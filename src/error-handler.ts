import type { ErrorHandler } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { AppEnv } from "@/index";
import { OrderNotCancellableError } from "@/modules/orders/errors/order-not-cancellable-error";
import { OrderNotDeliveringError } from "@/modules/orders/errors/order-not-delivering-error";
import { OrderNotFoundError } from "@/modules/orders/errors/order-not-found-error";
import { OrderNotPendingError } from "@/modules/orders/errors/order-not-pending-error";
import { OrderNotProcessingError } from "@/modules/orders/errors/order-not-processing-error";
import { ProductNotAvailableError } from "@/modules/orders/errors/product-not-available-error";
import { ProductNotFoundError } from "@/modules/products/errors/product-not-found-error";
import { InvalidOpeningHoursError } from "@/modules/restaurants/errors/invalid-opening-hours-error";
import { RestaurantAlreadyExistsError } from "@/modules/restaurants/errors/restaurant-already-exists-error";
import { RestaurantNotFoundError } from "@/modules/restaurants/errors/restaurant-not-found-error";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";

type ErrorConstructor = abstract new (...args: never[]) => Error;

interface ErrorStatusMapping {
  errorType: ErrorConstructor;
  status: ContentfulStatusCode;
}

const errorStatusMappings: ErrorStatusMapping[] = [
  { errorType: UnauthorizedError, status: 401 },
  { errorType: RestaurantNotFoundError, status: 404 },
  { errorType: RestaurantAlreadyExistsError, status: 409 },
  { errorType: InvalidOpeningHoursError, status: 400 },
  { errorType: OrderNotFoundError, status: 404 },
  { errorType: OrderNotPendingError, status: 400 },
  { errorType: OrderNotProcessingError, status: 400 },
  { errorType: OrderNotDeliveringError, status: 400 },
  { errorType: OrderNotCancellableError, status: 400 },
  { errorType: ProductNotFoundError, status: 404 },
  { errorType: ProductNotAvailableError, status: 400 },
];

export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
  const mappedError = errorStatusMappings.find(
    ({ errorType }) => err instanceof errorType
  );

  if (!mappedError) {
    console.error(err);

    return c.json({ message: "Internal Server Error." }, 500);
  }

  return c.json({ message: err.message }, mappedError.status);
};
