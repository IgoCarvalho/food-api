import type { Module, SpecMap } from "@inferdi/inferdi";
import type { AccountsModule } from "@/modules/accounts/accounts-module";
import type { RestaurantsRepository } from "@/modules/restaurants";
import { SqliteRestaurantsRepository } from "@/modules/restaurants/repositories/sqlite/sqlite-restaurants-repository";
import type { SessionsRepository } from "./repositories/sessions-repository";
import { SqliteSessionsRepository } from "./repositories/sqlite/sqlite-sessions-repository";
import { LoginUseCase } from "./use-cases/login";
import { RefreshSessionUseCase } from "./use-cases/refresh-session";
import { SignOutUseCase } from "./use-cases/sign-out";

export type AuthModuleIn = AccountsModule;

export type AuthModuleOut = SpecMap<{
  restaurantsRepository: RestaurantsRepository;
  sessionsRepository: SessionsRepository;
  loginUseCase: LoginUseCase;
  refreshSessionUseCase: RefreshSessionUseCase;
  signOutUseCase: SignOutUseCase;
}>;

export type AuthModule = AuthModuleIn & AuthModuleOut;

export const authModule: Module<AuthModuleIn, AuthModuleOut> = (c) =>
  c
    .registerClass("restaurantsRepository", SqliteRestaurantsRepository, ["db"])
    .registerClass("sessionsRepository", SqliteSessionsRepository, ["db"])
    .registerClass("loginUseCase", LoginUseCase, [
      "usersRepository",
      "restaurantsRepository",
      "sessionsRepository",
      "hashComparer",
      "encrypter",
    ])
    .registerClass("refreshSessionUseCase", RefreshSessionUseCase, [
      "sessionsRepository",
      "encrypter",
    ])
    .registerClass("signOutUseCase", SignOutUseCase, [
      "sessionsRepository",
      "encrypter",
    ]);
