import { z } from 'zod';
import { SIMULATION_SCENARIOS, type SearchParams } from './types';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/** Validates YYYY-MM-DD format and ensures the calendar date actually exists. */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDate, { message: 'Must be a valid ISO date (YYYY-MM-DD)' });

export const searchParamsSchema = z
  .object({
    city: z
      .string()
      .trim()
      .min(1, 'City is required')
      .max(100, 'City name must be at most 100 characters'),
    checkIn: isoDateSchema,
    checkOut: isoDateSchema,
    scenario: z.enum(SIMULATION_SCENARIOS).optional().default('normal'),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: 'Check-out date must be after check-in date',
    path: ['checkOut'],
  });

export type ValidationResult =
  | { success: true; data: SearchParams }
  | { success: false; error: string };

/** Parses and validates raw hotel search input using Zod. */
export function validateSearchParams(input: unknown): ValidationResult {
  const parsed = searchParamsSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Invalid search parameters',
    };
  }
  return { success: true, data: parsed.data };
}
