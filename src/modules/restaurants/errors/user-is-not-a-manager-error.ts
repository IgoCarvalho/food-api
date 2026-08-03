export class UserIsNotAManagerError extends Error {
  constructor() {
    super("User is not a manager.");
  }
}
