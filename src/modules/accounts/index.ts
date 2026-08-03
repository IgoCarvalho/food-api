import Elysia from "elysia";
import { getProfileRoute } from "./routes/get-profile";
import type { GetProfileUseCase } from "./use-cases/get-profile";

export type {
  CreateUserData,
  UserRole,
  UserRow,
  UsersRepository,
} from "./repositories/users-repository";

export interface AccountsModuleDeps {
  getProfile: GetProfileUseCase;
}

export const accountsModule = ({ getProfile }: AccountsModuleDeps) =>
  new Elysia().use(getProfileRoute(getProfile));
