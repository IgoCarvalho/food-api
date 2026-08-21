import { swaggerUI } from "@hono/swagger-ui";
import { OpenAPIHono } from "@hono/zod-openapi";
import { inferdiHono } from "@inferdi/hono";
import { sql } from "drizzle-orm";
import type { AppEnv } from ".";
import type { RootContainer } from "./container";
import { accountsRoutes } from "./modules/accounts";
import { authRoutes } from "./modules/auth";
import { ACCESS_COOKIE_NAME } from "./modules/auth/constants";
import { metricsRoutes } from "./modules/metrics";
import { ordersRoutes } from "./modules/orders";
import { OrderNotCancellableError } from "./modules/orders/errors/order-not-cancellable-error";
import { OrderNotDeliveringError } from "./modules/orders/errors/order-not-delivering-error";
import { OrderNotFoundError } from "./modules/orders/errors/order-not-found-error";
import { OrderNotPendingError } from "./modules/orders/errors/order-not-pending-error";
import { OrderNotProcessingError } from "./modules/orders/errors/order-not-processing-error";
import { restaurantsRoutes } from "./modules/restaurants";
import { InvalidOpeningHoursError } from "./modules/restaurants/errors/invalid-opening-hours-error";
import { RestaurantAlreadyExistsError } from "./modules/restaurants/errors/restaurant-already-exists-error";
import { RestaurantNotFoundError } from "./modules/restaurants/errors/restaurant-not-found-error";
import { UnauthorizedError } from "./shared/errors/unauthorized-error";

export function buildApp(root: RootContainer) {
  const app = new OpenAPIHono<AppEnv>();

  app.use("*", inferdiHono({ container: root, key: "container" }));

  app.onError((err, c) => {
    if (err instanceof UnauthorizedError) {
      return c.json({ message: err.message }, 401);
    }

    if (err instanceof RestaurantNotFoundError) {
      return c.json({ message: err.message }, 404);
    }

    if (err instanceof RestaurantAlreadyExistsError) {
      return c.json({ message: err.message }, 409);
    }

    if (err instanceof InvalidOpeningHoursError) {
      return c.json({ message: err.message }, 400);
    }

    if (err instanceof OrderNotFoundError) {
      return c.json({ message: err.message }, 404);
    }

    if (
      err instanceof OrderNotPendingError ||
      err instanceof OrderNotProcessingError ||
      err instanceof OrderNotDeliveringError ||
      err instanceof OrderNotCancellableError
    ) {
      return c.json({ message: err.message }, 400);
    }

    console.error(err);

    return c.json({ message: "Internal Server Error." }, 500);
  });

  app.get("/", (c) => c.json({ ok: true }));

  app.get("/_di/health", async (c) => {
    const db = c.var.container.get("db");

    await db.run(sql`select 1`);

    return c.json({ ok: true });
  });

  app.route("/", accountsRoutes);
  app.route("/auth", authRoutes);
  app.route("/metrics", metricsRoutes);
  app.route("/orders", ordersRoutes);
  app.route("/restaurants", restaurantsRoutes);

  app.openAPIRegistry.registerComponent("securitySchemes", "CookieAuth", {
    type: "apiKey",
    in: "cookie",
    name: ACCESS_COOKIE_NAME,
  });

  app.doc("/openapi.json", {
    openapi: "3.0.0",
    info: {
      version: "1.0.0",
      title: "My API",
    },
    servers: [{ url: "/" }],
  });

  app.get("/docs", swaggerUI({ url: "/openapi.json" }));

  return app;
}
