import { describe, expect, it } from "bun:test";
import { RestaurantNotFoundError } from "@/modules/restaurants/errors/restaurant-not-found-error";
import { makeProduct, makeRestaurant } from "@/shared/testing/builders";
import { FakeProductsRepository } from "@/shared/testing/fakes/fake-products-repository";
import { FakeRestaurantsRepository } from "@/shared/testing/fakes/fake-restaurants-repository";
import { GetRestaurantMenuUseCase } from "./get-restaurant-menu";

describe("GetRestaurantMenuUseCase", () => {
  const setup = () => {
    const productsRepository = new FakeProductsRepository();
    const restaurantsRepository = new FakeRestaurantsRepository();
    const useCase = new GetRestaurantMenuUseCase(
      productsRepository,
      restaurantsRepository
    );

    return { productsRepository, restaurantsRepository, useCase };
  };

  it("throws RestaurantNotFoundError when the restaurant does not exist", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ restaurantId: "restaurant-1" })
    ).rejects.toThrow(RestaurantNotFoundError);
  });

  it("returns only the active products of the restaurant", async () => {
    const { productsRepository, restaurantsRepository, useCase } = setup();
    restaurantsRepository.seed(makeRestaurant());
    productsRepository.seed(
      makeProduct({
        id: "product-1",
        restaurantId: "restaurant-1",
        active: true,
      })
    );
    productsRepository.seed(
      makeProduct({
        id: "product-2",
        restaurantId: "restaurant-1",
        active: false,
      })
    );

    const result = await useCase.execute({ restaurantId: "restaurant-1" });

    expect(result.products).toHaveLength(1);
    expect(result.products[0]?.id).toBe("product-1");
  });
});
