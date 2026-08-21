export class OrderNotCancellableError extends Error {
  constructor() {
    super("You can only cancel pending or processing orders.");
  }
}
