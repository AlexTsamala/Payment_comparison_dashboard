import { z } from "zod";

export const transactionStatusFilterSchema = z.enum([
  "all",
  "matched",
  "unmatched",
  "ignored",
]);
export type TransactionStatusFilter = z.infer<
  typeof transactionStatusFilterSchema
>;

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

export const PAGE_SIZE = 15;

export const transactionFiltersSchema = z.object({
  status: transactionStatusFilterSchema.catch("all"),
  month: monthFilterSchema,
  search: z.string().trim().max(200).optional(),
  sortBy: sortBySchema,
  sortDir: sortDirSchema,
  page: z.coerce.number().int().min(1).catch(1),
});
export type TransactionFilters = z.infer<typeof transactionFiltersSchema>;

export const monthParamSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, "Expected YYYY-MM"),
});
export type MonthParam = z.infer<typeof monthParamSchema>;


export function parseTransactionFilters(
  params: Record<string, string | undefined>,
): TransactionFilters {
  return transactionFiltersSchema.parse(params);
}
