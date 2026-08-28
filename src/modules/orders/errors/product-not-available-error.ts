export class ProductNotAvailableError extends Error {
  constructor() {
    super("Product is not available for ordering.");
  }
}
