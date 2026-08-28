import type { Module, SpecMap } from "@inferdi/inferdi";
import type { AuthModule } from "@/modules/auth";
import type { ProductsRepository } from "./repositories/products-repository";
import { SqliteProductsRepository } from "./repositories/sqlite/sqlite-products-repository";
import { CreateProductUseCase } from "./use-cases/create-product";
import { DeleteProductUseCase } from "./use-cases/delete-product";
import { GetProductUseCase } from "./use-cases/get-product";
import { GetRestaurantMenuUseCase } from "./use-cases/get-restaurant-menu";
import { ListProductsUseCase } from "./use-cases/list-products";
import { UpdateProductUseCase } from "./use-cases/update-product";

type ProductsModuleIn = AuthModule;

type ProductsModuleOut = SpecMap<{
  productsRepository: ProductsRepository;
  createProductUseCase: CreateProductUseCase;
  deleteProductUseCase: DeleteProductUseCase;
  getProductUseCase: GetProductUseCase;
  getRestaurantMenuUseCase: GetRestaurantMenuUseCase;
  listProductsUseCase: ListProductsUseCase;
  updateProductUseCase: UpdateProductUseCase;
}>;

export type ProductsModule = ProductsModuleIn & ProductsModuleOut;

export const productsModule: Module<ProductsModuleIn, ProductsModuleOut> = (
  c
) =>
  c
    .registerClass("productsRepository", SqliteProductsRepository, ["db"])
    .registerClass("createProductUseCase", CreateProductUseCase, [
      "productsRepository",
    ])
    .registerClass("deleteProductUseCase", DeleteProductUseCase, [
      "productsRepository",
    ])
    .registerClass("getProductUseCase", GetProductUseCase, [
      "productsRepository",
    ])
    .registerClass("getRestaurantMenuUseCase", GetRestaurantMenuUseCase, [
      "productsRepository",
      "restaurantsRepository",
    ])
    .registerClass("listProductsUseCase", ListProductsUseCase, [
      "productsRepository",
    ])
    .registerClass("updateProductUseCase", UpdateProductUseCase, [
      "productsRepository",
    ]);
