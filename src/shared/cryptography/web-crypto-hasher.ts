import type { HashComparer } from "./interfaces/hash-comparer";
import type { HashGenerator } from "./interfaces/hash-generator";

export class WebCryptoHasher implements HashComparer, HashGenerator {
  private async hashPassword(
    password: string,
    providedSalt?: Uint8Array
  ): Promise<string> {
    const encoder = new TextEncoder();
    // Use provided salt if available, otherwise generate a new one
    const salt = providedSalt || crypto.getRandomValues(new Uint8Array(16));
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits", "deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt as Uint8Array<ArrayBuffer>,
        iterations: 100_000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
    const exportedKey = (await crypto.subtle.exportKey(
      "raw",
      key
    )) as ArrayBuffer;
    const hashBuffer = new Uint8Array(exportedKey);
    const hashArray = Array.from(hashBuffer);
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const saltHex = Array.from(salt)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return `${saltHex}:${hashHex}`;
  }

  async hash(plainText: string): Promise<string> {
    return await this.hashPassword(plainText);
  }

  async compare(passwordAttempt: string, hash: string): Promise<boolean> {
    const [saltHex, originalHash] = hash.split(":");
    const matchResult = saltHex.match(/.{1,2}/g);
    if (!matchResult) {
      throw new Error("Invalid salt format");
    }
    const salt = new Uint8Array(
      matchResult.map((byte) => Number.parseInt(byte, 16))
    );
    const attemptHashWithSalt = await this.hashPassword(passwordAttempt, salt);
    const [, attemptHash] = attemptHashWithSalt.split(":");
    return attemptHash === originalHash;
  }
}
