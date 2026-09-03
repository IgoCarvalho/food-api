import { describe, expect, it } from "bun:test";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { makeOrder } from "@/shared/testing/builders";
import { FakeOrdersRepository } from "@/shared/testing/fakes/fake-orders-repository";
import { OrderNotCancellableError } from "../errors/order-not-cancellable-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import { CancelOrderUseCase } from "./cancel-order";

describe("CancelOrderUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new CancelOrderUseCase(ordersRepository);

    return { ordersRepository, useCase };
  };

  it("throws UnauthorizedError when there is no restaurantId or userId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({ orderId: "order-1" })).rejects.toThrow(
      UnauthorizedError
    );
  });

  describe("manager", () => {
    it("cancels a pending order of its restaurant", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          restaurantId: "restaurant-1",
          status: "pending",
        })
      );

      await useCase.execute({
        orderId: "order-1",
        restaurantId: "restaurant-1",
      });

      expect(ordersRepository.rows.get("order-1")?.status).toBe("canceled");
    });

    it("cancels a processing order of its restaurant", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          restaurantId: "restaurant-1",
          status: "processing",
        })
      );

      await useCase.execute({
        orderId: "order-1",
        restaurantId: "restaurant-1",
      });

      expect(ordersRepository.rows.get("order-1")?.status).toBe("canceled");
    });

    it("throws OrderNotCancellableError when the order is not cancellable", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          restaurantId: "restaurant-1",
          status: "delivered",
        })
      );

      await expect(
        useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" })
      ).rejects.toThrow(OrderNotCancellableError);
    });

    it("throws OrderNotFoundError when the order belongs to another restaurant", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          restaurantId: "restaurant-2",
          status: "pending",
        })
      );

      await expect(
        useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" })
      ).rejects.toThrow(OrderNotFoundError);
    });
  });

  describe("customer", () => {
    it("cancels its own pending order", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          customerId: "customer-1",
          status: "pending",
        })
      );

      await useCase.execute({ orderId: "order-1", userId: "customer-1" });

      expect(ordersRepository.rows.get("order-1")?.status).toBe("canceled");
    });

    it("throws OrderNotCancellableError when its order is not pending", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          customerId: "customer-1",
          status: "processing",
        })
      );

      await expect(
        useCase.execute({ orderId: "order-1", userId: "customer-1" })
      ).rejects.toThrow(OrderNotCancellableError);
    });

    it("throws OrderNotFoundError when canceling another customer's order", async () => {
      const { ordersRepository, useCase } = setup();
      ordersRepository.seed(
        makeOrder({
          id: "order-1",
          customerId: "customer-2",
          status: "pending",
        })
      );

      await expect(
        useCase.execute({ orderId: "order-1", userId: "customer-1" })
      ).rejects.toThrow(OrderNotFoundError);
    });
  });
});
