export class RestaurantAlreadyExistsError extends Error {
  constructor() {
    super("Restaurant already exists.");
  }
}
