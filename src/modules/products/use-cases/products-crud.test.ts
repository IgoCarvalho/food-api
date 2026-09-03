import { describe, expect, it } from "bun:test";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { makeProduct } from "@/shared/testing/builders";
import { FakeProductsRepository } from "@/shared/testing/fakes/fake-products-repository";
import { ProductNotFoundError } from "../errors/product-not-found-error";
import { CreateProductUseCase } from "./create-product";
import { DeleteProductUseCase } from "./delete-product";
import { GetProductUseCase } from "./get-product";
import { ListProductsUseCase } from "./list-products";
import { UpdateProductUseCase } from "./update-product";

describe("CreateProductUseCase", () => {
  const setup = () => {
    const productsRepository = new FakeProductsRepository();
    const useCase = new CreateProductUseCase(productsRepository);

    return { productsRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ name: "Burger", priceInCents: 2000 })
    ).rejects.toThrow(UnauthorizedError);
  });

  it("creates and persists the product", async () => {
    const { productsRepository, useCase } = setup();

    const result = await useCase.execute({
      restaurantId: "restaurant-1",
      name: "Burger",
      description: "A tasty burger",
      priceInCents: 2000,
      category: "Burgers",
      active: true,
    });

    expect(result.product.name).toBe("Burger");
    expect(productsRepository.rows.get(result.product.id)?.restaurantId).toBe(
      "restaurant-1"
    );
  });
});

describe("UpdateProductUseCase", () => {
  const setup = () => {
    const productsRepository = new FakeProductsRepository();
    const useCase = new UpdateProductUseCase(productsRepository);

    return { productsRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ productId: "product-1", name: "New name" })
    ).rejects.toThrow(UnauthorizedError);
  });

  it("throws ProductNotFoundError when the product does not exist", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({
        productId: "product-1",
        restaurantId: "restaurant-1",
        name: "New name",
      })
    ).rejects.toThrow(ProductNotFoundError);
  });

  it("updates the product", async () => {
    const { productsRepository, useCase } = setup();
    productsRepository.seed(makeProduct({ id: "product-1", name: "Old name" }));

    await useCase.execute({
      productId: "product-1",
      restaurantId: "restaurant-1",
      name: "New name",
      priceInCents: 3000,
    });

    const updated = productsRepository.rows.get("product-1");
    expect(updated?.name).toBe("New name");
    expect(updated?.priceInCents).toBe(3000);
  });
});

describe("DeleteProductUseCase", () => {
  const setup = () => {
    const productsRepository = new FakeProductsRepository();
    const useCase = new DeleteProductUseCase(productsRepository);

    return { productsRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({ productId: "product-1" })).rejects.toThrow(
      UnauthorizedError
    );
  });

  it("throws ProductNotFoundError when the product does not exist", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ productId: "product-1", restaurantId: "restaurant-1" })
    ).rejects.toThrow(ProductNotFoundError);
  });

  it("deletes the product", async () => {
    const { productsRepository, useCase } = setup();
    productsRepository.seed(makeProduct({ id: "product-1" }));

    await useCase.execute({
      productId: "product-1",
      restaurantId: "restaurant-1",
    });

    expect(productsRepository.rows.has("product-1")).toBe(false);
  });
});

describe("GetProductUseCase", () => {
  const setup = () => {
    const productsRepository = new FakeProductsRepository();
    const useCase = new GetProductUseCase(productsRepository);

    return { productsRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({ productId: "product-1" })).rejects.toThrow(
      UnauthorizedError
    );
  });

  it("throws ProductNotFoundError when the product does not exist", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ productId: "product-1", restaurantId: "restaurant-1" })
    ).rejects.toThrow(ProductNotFoundError);
  });

  it("returns the product", async () => {
    const { productsRepository, useCase } = setup();
    productsRepository.seed(makeProduct({ id: "product-1", name: "Burger" }));

    const result = await useCase.execute({
      productId: "product-1",
      restaurantId: "restaurant-1",
    });

    expect(result.product.name).toBe("Burger");
  });
});

describe("ListProductsUseCase", () => {
  const setup = () => {
    const productsRepository = new FakeProductsRepository();
    const useCase = new ListProductsUseCase(productsRepository);

    return { productsRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({})).rejects.toThrow(UnauthorizedError);
  });

  it("lists only products of the restaurant", async () => {
    const { productsRepository, useCase } = setup();
    productsRepository.seed(
      makeProduct({ id: "product-1", restaurantId: "restaurant-1" })
    );
    productsRepository.seed(
      makeProduct({ id: "product-2", restaurantId: "restaurant-2" })
    );

    const result = await useCase.execute({ restaurantId: "restaurant-1" });

    expect(result.products).toHaveLength(1);
    expect(result.products[0]?.id).toBe("product-1");
  });
});
