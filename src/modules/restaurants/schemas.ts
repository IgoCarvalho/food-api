import { z } from "@hono/zod-openapi";
import { cuisineTypes } from "./cuisine-types";
import {
  OPENING_HOURS_MAX_ENTRIES,
  TIME_REGEX,
} from "./services/opening-hours";

const openingHoursEntrySchema = z
  .object({
    day: z.number().int().min(0).max(6).openapi({
      description: "Day of the week (0 = Sunday, 6 = Saturday).",
      example: 1,
    }),
    open: z
      .string()
      .regex(TIME_REGEX)
      .openapi({ description: "Opening time (HH:MM).", example: "09:00" }),
    close: z
      .string()
      .regex(TIME_REGEX)
      .openapi({ description: "Closing time (HH:MM).", example: "22:00" }),
  })
  .refine((entry) => entry.open < entry.close, {
    message: "close must be after open.",
    path: ["close"],
  })
  .openapi("OpeningHoursEntry");

export const openingHoursSchema = z
  .array(openingHoursEntrySchema)
  .max(OPENING_HOURS_MAX_ENTRIES, {
    message: `at most ${OPENING_HOURS_MAX_ENTRIES} entries.`,
  })
  .refine(
    (entries) =>
      new Set(entries.map((entry) => entry.day)).size === entries.length,
    { message: "days must be unique." }
  )
  .openapi("OpeningHours");

const baseRestaurantSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  coverImageUrl: z.string().nullable(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  cuisineType: z.enum(cuisineTypes).nullable(),
  deliveryFee: z.number().int().nullable(),
  minimumOrder: z.number().int().nullable(),
  deliveryTimeMinutes: z.number().int().nullable(),
  active: z.boolean(),
  openingHours: openingHoursSchema.nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const publicRestaurantSchema =
  baseRestaurantSchema.openapi("PublicRestaurant");

export const managedRestaurantSchema = baseRestaurantSchema
  .extend({
    managerId: z.string(),
  })
  .openapi("ManagedRestaurant");

export const errorSchema = z
  .object({
    message: z.string(),
  })
  .openapi("RestaurantErrorResponse");
