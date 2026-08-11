import { sign } from "hono/jwt";
import type { ConfigService } from "../config-service";
import type { Encrypter } from "./interfaces/encrypter";

export class JwtEncrypter implements Encrypter {
  constructor(private readonly config: ConfigService) {}

  async encrypt(payload: Record<string, unknown>): Promise<string> {
    const secretKey = this.config.get("JWT_SECRET_KEY");
    const token = await sign(payload, secretKey, "HS256");
    return token;
  }
}
