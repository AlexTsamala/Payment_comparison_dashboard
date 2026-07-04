import { z } from "zod";

/**
 * Body for PATCH /api/transactions/[id] — a discriminated action.
 *
 * companyId uses z.guid() rather than z.uuid(): the seed data's UUIDs don't set
 * the RFC-4122 version/variant nibbles (Postgres accepts them, but z.uuid()
 * rejects them). z.guid() validates the UUID shape without those constraints.
 */
export const updateTransactionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), companyId: z.guid() }),
  z.object({ action: z.literal("ignore") }),
  z.object({ action: z.literal("unmatch") }),
]);

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
