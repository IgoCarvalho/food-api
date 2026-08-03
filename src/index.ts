import cors from "@elysiajs/cors";
import { Elysia } from "elysia";
import { accountsModule } from "@/modules/accounts";
import { SqliteUsersRepository } from "@/modules/accounts/repositories/sqlite/sqlite-users-repository";
import { GetProfileUseCase } from "@/modules/accounts/use-cases/get-profile";
import { authModule } from "@/modules/auth";
import { SqliteAuthLinksRepository } from "@/modules/auth/repositories/sqlite/sqlite-auth-links-repository";
import { AuthenticateFromLinkUseCase } from "@/modules/auth/use-cases/authenticate-from-link";
import { SendAuthLinkUseCase } from "@/modules/auth/use-cases/send-auth-link";
import { metricsModule } from "@/modules/metrics";
import { GetDailyRevenueInPeriodUseCase } from "@/modules/metrics/use-cases/get-daily-revenue-in-period";
import { GetDayOrdersAmountUseCase } from "@/modules/metrics/use-cases/get-day-orders-amount";
import { GetMonthCanceledOrdersAmountUseCase } from "@/modules/metrics/use-cases/get-month-canceled-orders-amount";
import { GetMonthOrdersAmountUseCase } from "@/modules/metrics/use-cases/get-month-orders-amount";
import { GetMonthRevenueUseCase } from "@/modules/metrics/use-cases/get-month-revenue";
import { GetPopularProductsUseCase } from "@/modules/metrics/use-cases/get-popular-products";
import { ordersModule } from "@/modules/orders";
import { SqliteOrdersRepository } from "@/modules/orders/repositories/sqlite/sqlite-orders-repository";
import { ApproveOrderUseCase } from "@/modules/orders/use-cases/approve-order";
import { CancelOrderUseCase } from "@/modules/orders/use-cases/cancel-order";
import { DeliverOrderUseCase } from "@/modules/orders/use-cases/deliver-order";
import { DispatchOrderUseCase } from "@/modules/orders/use-cases/dispatch-order";
import { GetOrderDetailsUseCase } from "@/modules/orders/use-cases/get-order-details";
import { ListOrdersUseCase } from "@/modules/orders/use-cases/list-orders";
import { SqliteProductsRepository } from "@/modules/products/repositories/sqlite/sqlite-products-repository";
import { restaurantsModule } from "@/modules/restaurants";
import { SqliteRestaurantsRepository } from "@/modules/restaurants/repositories/sqlite/sqlite-restaurants-repository";
import { GetManagedRestaurantUseCase } from "@/modules/restaurants/use-cases/get-managed-restaurant";
import { GetRestaurantWithProductsUseCase } from "@/modules/restaurants/use-cases/get-restaurant-with-products";
import { RegisterRestaurantUseCase } from "@/modules/restaurants/use-cases/register-restaurant";
import { UpdateProfileUseCase } from "@/modules/restaurants/use-cases/update-profile";

const authLinksRepo = new SqliteAuthLinksRepository();
const usersRepo = new SqliteUsersRepository();
const restaurantsRepo = new SqliteRestaurantsRepository();
const ordersRepo = new SqliteOrdersRepository();
const productsRepo = new SqliteProductsRepository();

const app = new Elysia()
  .use(cors())
  .onError(({ error, code }) => {
    console.error({ code, error });
  })
  .use(
    authModule({
      sendAuthLink: new SendAuthLinkUseCase(usersRepo, authLinksRepo),
      authenticateFromLink: new AuthenticateFromLinkUseCase(
        authLinksRepo,
        restaurantsRepo
      ),
    })
  )
  .use(accountsModule({ getProfile: new GetProfileUseCase(usersRepo) }))
  .use(
    restaurantsModule({
      registerRestaurant: new RegisterRestaurantUseCase(
        usersRepo,
        restaurantsRepo
      ),
      getManagedRestaurant: new GetManagedRestaurantUseCase(restaurantsRepo),
      updateProfile: new UpdateProfileUseCase(restaurantsRepo),
      getRestaurant: new GetRestaurantWithProductsUseCase(
        restaurantsRepo,
        productsRepo
      ),
    })
  )
  .use(
    ordersModule({
      listOrders: new ListOrdersUseCase(ordersRepo),
      getOrderDetails: new GetOrderDetailsUseCase(ordersRepo),
      approveOrder: new ApproveOrderUseCase(ordersRepo),
      cancelOrder: new CancelOrderUseCase(ordersRepo),
      deliverOrder: new DeliverOrderUseCase(ordersRepo),
      dispatchOrder: new DispatchOrderUseCase(ordersRepo),
    })
  )
  .use(
    metricsModule({
      getDailyRevenueInPeriod: new GetDailyRevenueInPeriodUseCase(ordersRepo),
      getDayOrdersAmount: new GetDayOrdersAmountUseCase(ordersRepo),
      getMonthCanceledOrdersAmount: new GetMonthCanceledOrdersAmountUseCase(
        ordersRepo
      ),
      getMonthOrdersAmount: new GetMonthOrdersAmountUseCase(ordersRepo),
      getMonthRevenue: new GetMonthRevenueUseCase(ordersRepo),
      getPopularProducts: new GetPopularProductsUseCase(productsRepo),
    })
  );

app.listen(3333);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
