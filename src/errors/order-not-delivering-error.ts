export class OrderNotDeliveringError extends Error {
  constructor() {
    super("You can only deliver orders that are being delivered.");
  }
}
