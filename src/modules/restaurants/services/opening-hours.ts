import { z } from "zod";
import { InvalidOpeningHoursError } from "../errors/invalid-opening-hours-error";

export const TIME_REGEX = /^\d{2}:\d{2}$/;
export const OPENING_HOURS_MAX_ENTRIES = 7;

const openingHoursEntrySchema = z
  .object({
    day: z.number().int().min(0).max(6),
    open: z.string().regex(TIME_REGEX),
    close: z.string().regex(TIME_REGEX),
  })
  .refine((entry) => entry.open < entry.close, {
    message: "close must be after open.",
    path: ["close"],
  });

const openingHoursSchema = z
  .array(openingHoursEntrySchema)
  .max(OPENING_HOURS_MAX_ENTRIES, {
    message: `at most ${OPENING_HOURS_MAX_ENTRIES} entries.`,
  })
  .refine(
    (entries) =>
      new Set(entries.map((entry) => entry.day)).size === entries.length,
    { message: "days must be unique." }
  );

export type OpeningHoursEntry = z.infer<typeof openingHoursEntrySchema>;
export type OpeningHoursData = z.infer<typeof openingHoursSchema>;

export class OpeningHours {
  private constructor(private readonly entries: OpeningHoursData) {}

  static from(entries: OpeningHoursData): OpeningHours {
    const parsed = openingHoursSchema.safeParse(entries);

    if (!parsed.success) {
      throw new InvalidOpeningHoursError();
    }

    return new OpeningHours(parsed.data);
  }

  static parse(raw: string | null): OpeningHours | null {
    if (!raw) {
      return null;
    }

    try {
      const parsed = openingHoursSchema.safeParse(JSON.parse(raw));

      return parsed.success ? new OpeningHours(parsed.data) : null;
    } catch {
      return null;
    }
  }

  serialize(): string {
    return JSON.stringify(this.entries);
  }

  toJSON(): OpeningHoursData {
    return this.entries;
  }
}
