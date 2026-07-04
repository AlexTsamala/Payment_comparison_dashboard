import { z } from "zod";

/** Status filter for the transactions table ("all" = no status filter). */
export const transactionStatusFilterSchema = z.enum([
  "all",
  "matched",
  "unmatched",
  "ignored",
]);
export type TransactionStatusFilter = z.infer<
  typeof transactionStatusFilterSchema
>;

/** A month as `YYYY-MM`, or "all" for every month. */
export const monthFilterSchema = z
  .union([
    z.literal("all"),
    z.string().regex(/^\d{4}-\d{2}$/, "Expected YYYY-MM"),
  ])
  .catch("all");

export const sortBySchema = z
  .enum(["entry_date", "amount"])
  .catch("entry_date");
export const sortDirSchema = z.enum(["asc", "desc"]).catch("desc");

/** Rows per page for the transactions table. */
export const PAGE_SIZE = 15;

/** Full filter/sort/search/pagination state for the transactions list. */
export const transactionFiltersSchema = z.object({
  status: transactionStatusFilterSchema.catch("all"),
  month: monthFilterSchema,
  search: z.string().trim().max(200).optional(),
  sortBy: sortBySchema,
  sortDir: sortDirSchema,
  page: z.coerce.number().int().min(1).catch(1),
});
export type TransactionFilters = z.infer<typeof transactionFiltersSchema>;

/** A required `YYYY-MM` month, used by the stats/reconciliation endpoints. */
export const monthParamSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, "Expected YYYY-MM"),
});
export type MonthParam = z.infer<typeof monthParamSchema>;

/** Parse loosely-typed query params (e.g. URLSearchParams) into filters. */
export function parseTransactionFilters(
  params: Record<string, string | undefined>,
): TransactionFilters {
  return transactionFiltersSchema.parse(params);
}
