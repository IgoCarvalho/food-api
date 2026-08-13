import { sign, verify } from "hono/jwt";
import type { ConfigService } from "../config-service";
import type { Encrypter } from "./interfaces/encrypter";

export class JwtEncrypter implements Encrypter {
  constructor(private readonly config: ConfigService) {}

  async encrypt(payload: Record<string, unknown>): Promise<string> {
    const secretKey = this.config.get("JWT_SECRET_KEY");
    const token = await sign(payload, secretKey, "HS256");
    return token;
  }

  async verify<T>(token: string): Promise<T | null> {
    try {
      const secretKey = this.config.get("JWT_SECRET_KEY");
      const payload = await verify(token, secretKey, "HS256");
      return payload as unknown as T;
    } catch {
      return null;
    }
  }
}
