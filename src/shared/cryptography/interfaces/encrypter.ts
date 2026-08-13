export interface Encrypter {
  encrypt(payload: Record<string, unknown>): Promise<string>;
  verify<T>(token: string): Promise<T | null>;
}
