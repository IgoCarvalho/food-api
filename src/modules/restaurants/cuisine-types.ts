import type { CuisineType as SharedCuisineType } from "@/shared/database/schema/restaurants";
import { cuisineTypes as sharedCuisineTypes } from "@/shared/database/schema/restaurants";

export const cuisineTypes = sharedCuisineTypes;
export type CuisineType = SharedCuisineType;

export function isCuisineType(value: string): value is CuisineType {
  return (cuisineTypes as readonly string[]).includes(value);
}
