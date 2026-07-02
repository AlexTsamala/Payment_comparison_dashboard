import { z } from "zod";

/** Body for PATCH /api/transactions/[id] — a discriminated action. */
export const updateTransactionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), companyId: z.string().uuid() }),
  z.object({ action: z.literal("ignore") }),
  z.object({ action: z.literal("unmatch") }),
]);

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
