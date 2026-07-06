import { z } from "zod";

export const updateTransactionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), companyId: z.guid() }),
  z.object({ action: z.literal("ignore") }),
  z.object({ action: z.literal("unmatch") }),
]);

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
