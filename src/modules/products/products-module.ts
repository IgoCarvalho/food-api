import type { Module, SpecMap } from "@inferdi/inferdi";
import type { OrdersModule } from "../orders";
import type { ProductsRepository } from "./repositories/products-repository";
import { SqliteProductsRepository } from "./repositories/sqlite/sqlite-products-repository";

type ProductsModuleIn = OrdersModule;

type ProductsModuleOut = SpecMap<{
  productsRepository: ProductsRepository;
}>;

export type ProductsModule = ProductsModuleIn & ProductsModuleOut;

export const productsModule: Module<ProductsModuleIn, ProductsModuleOut> = (
  c
) => c.registerClass("productsRepository", SqliteProductsRepository, ["db"]);
