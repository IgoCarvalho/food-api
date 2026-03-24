import cors from "@elysiajs/cors";
import { Elysia } from "elysia";
import { approveOrder } from "./routes/approve-order";
import { authenticateFromLink } from "./routes/authenticate-from-link";
import { cancelOrder } from "./routes/cancel-order";
import { deliverOrder } from "./routes/deliver-order";
import { dispatchOrder } from "./routes/dispatch-order";
import { getDailyRevenueInPeriod } from "./routes/get-daily-revenue-in-period";
import { getDayOrdersAmount } from "./routes/get-day-orders-amount";
import { getManagedRestaurant } from "./routes/get-managed-restaurant";
import { getMonthCanceledOrdersAmount } from "./routes/get-month-canceled-orders-amount";
import { getMonthOrdersAmount } from "./routes/get-month-orders-amount";
import { getMonthRevenue } from "./routes/get-month-revenue";
import { getOrderDetails } from "./routes/get-order-details";
import { getPopularProducts } from "./routes/get-popular-products";
import { getProfile } from "./routes/get-profile";
import { listOrders } from "./routes/list-orders";
import { registerRestaurant } from "./routes/register-restaurant";
import { sendAuthLink } from "./routes/send-auth-link";
import { signOut } from "./routes/sign-out";
import { updateProfile } from "./routes/update-profile";

const app = new Elysia()
  .use(cors())
  .onError(({ error, code }) => {
    console.error({ code, error });
  })
  .use(updateProfile)
  .use(getDailyRevenueInPeriod)
  .use(getPopularProducts)
  .use(getMonthCanceledOrdersAmount)
  .use(getMonthOrdersAmount)
  .use(getDayOrdersAmount)
  .use(getMonthRevenue)
  .use(listOrders)
  .use(approveOrder)
  .use(dispatchOrder)
  .use(deliverOrder)
  .use(cancelOrder)
  .use(getOrderDetails)
  .use(registerRestaurant)
  .use(sendAuthLink)
  .use(authenticateFromLink)
  .use(getProfile)
  .use(getManagedRestaurant)
  .use(signOut);

app.listen(3333);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
