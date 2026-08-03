export class OrderNotProcessingError extends Error {
  constructor() {
    super("You can only dispatch orders that are being processed.");
  }
}
