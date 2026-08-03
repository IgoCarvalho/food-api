export class OrderNotCancellableError extends Error {
  constructor() {
    super("You can only cancel orders after dispatch.");
  }
}
