import type { Module, SpecMap } from "@inferdi/inferdi";
import type { AccountsModule } from "@/modules/accounts";
import type { RestaurantsRepository } from "./repositories/restaurants-repository";
import { SqliteRestaurantsRepository } from "./repositories/sqlite/sqlite-restaurants-repository";
import { GetManagedRestaurantUseCase } from "./use-cases/get-managed-restaurant";
import { GetRestaurantUseCase } from "./use-cases/get-restaurant";
import { RegisterRestaurantUseCase } from "./use-cases/register-restaurant";
import { UpdateProfileUseCase } from "./use-cases/update-profile";

type RestaurantsModuleIn = AccountsModule;

type RestaurantsModuleOut = SpecMap<{
  restaurantsRepository: RestaurantsRepository;
  getManagedRestaurantUseCase: GetManagedRestaurantUseCase;
  getRestaurantUseCase: GetRestaurantUseCase;
  registerRestaurantUseCase: RegisterRestaurantUseCase;
  updateProfileUseCase: UpdateProfileUseCase;
}>;

export type RestaurantsModule = RestaurantsModuleIn & RestaurantsModuleOut;

export const restaurantsModule: Module<
  RestaurantsModuleIn,
  RestaurantsModuleOut
> = (c) =>
  c
    .registerClass("restaurantsRepository", SqliteRestaurantsRepository, ["db"])
    .registerClass("getManagedRestaurantUseCase", GetManagedRestaurantUseCase, [
      "restaurantsRepository",
    ])
    .registerClass("getRestaurantUseCase", GetRestaurantUseCase, [
      "restaurantsRepository",
    ])
    .registerClass("registerRestaurantUseCase", RegisterRestaurantUseCase, [
      "usersRepository",
      "restaurantsRepository",
      "hashGenerator",
    ])
    .registerClass("updateProfileUseCase", UpdateProfileUseCase, [
      "restaurantsRepository",
    ]);
