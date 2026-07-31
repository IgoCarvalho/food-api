export class OrderNotPendingError extends Error {
  constructor() {
    super("You can only approve pending orders.");
  }
}
