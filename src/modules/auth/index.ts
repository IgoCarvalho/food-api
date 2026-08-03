import Elysia from "elysia";
import { authenticateFromLinkRoute } from "./routes/authenticate-from-link";
import { sendAuthLinkRoute } from "./routes/send-auth-link";
import { signOutRoute } from "./routes/sign-out";
import type { AuthenticateFromLinkUseCase } from "./use-cases/authenticate-from-link";
import type { SendAuthLinkUseCase } from "./use-cases/send-auth-link";

export { authPlugin } from "./auth-plugin";

export type {
  AuthLinkRow,
  AuthLinksRepository,
  CreateAuthLinkData,
} from "./repositories/auth-links-repository";

export interface AuthModuleDeps {
  sendAuthLink: SendAuthLinkUseCase;
  authenticateFromLink: AuthenticateFromLinkUseCase;
}

export const authModule = ({
  sendAuthLink,
  authenticateFromLink,
}: AuthModuleDeps) =>
  new Elysia()
    .use(sendAuthLinkRoute(sendAuthLink))
    .use(authenticateFromLinkRoute(authenticateFromLink))
    .use(signOutRoute);
