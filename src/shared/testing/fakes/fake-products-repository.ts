import { createId } from "@paralleldrive/cuid2";
import type {
  CreateProductData,
  PopularProduct,
  ProductRow,
  ProductsRepository,
  UpdateProductData,
} from "@/modules/products/repositories/products-repository";

export class FakeProductsRepository implements ProductsRepository {
  readonly rows = new Map<string, ProductRow>();

  seed(product: ProductRow): this {
    this.rows.set(product.id, product);
    return this;
  }

  findById(id: string, restaurantId: string): Promise<ProductRow | null> {
    const product = this.rows.get(id);

    if (!product || product.restaurantId !== restaurantId) {
      return Promise.resolve(null);
    }

    return Promise.resolve(product);
  }

  findManyByRestaurantId(restaurantId: string): Promise<ProductRow[]> {
    const products = [...this.rows.values()].filter((product) => {
      return product.restaurantId === restaurantId;
    });

    return Promise.resolve(products);
  }

  findActiveByRestaurantId(restaurantId: string): Promise<ProductRow[]> {
    const products = [...this.rows.values()].filter((product) => {
      return product.restaurantId === restaurantId && product.active === true;
    });

    return Promise.resolve(products);
  }

  findPopularByRestaurantId(): Promise<PopularProduct[]> {
    return Promise.resolve([]);
  }

  create(data: CreateProductData): Promise<ProductRow> {
    const now = new Date().toISOString();
    const product: ProductRow = {
      id: createId(),
      name: data.name,
      description: data.description ?? null,
      priceInCents: data.priceInCents,
      imageUrl: data.imageUrl ?? null,
      category: data.category ?? null,
      active: data.active ?? true,
      restaurantId: data.restaurantId,
      createdAt: now,
      updatedAt: now,
    };

    this.rows.set(product.id, product);
    return Promise.resolve(product);
  }

  update(id: string, data: UpdateProductData): Promise<void> {
    const current = this.rows.get(id);

    if (!current) {
      return Promise.resolve();
    }

    this.rows.set(id, {
      ...current,
      ...data,
      updatedAt: new Date().toISOString(),
    });
    return Promise.resolve();
  }

  delete(id: string): Promise<void> {
    this.rows.delete(id);
    return Promise.resolve();
  }
}
