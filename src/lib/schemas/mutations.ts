import { z } from "zod";

// Loose UUID shape (8-4-4-4-12 hex). The seed data uses UUIDs that don't set
// the RFC-4122 version/variant nibbles, so z.uuid() wrongly rejects them.
// Postgres accepts them and the foreign key is the real guard.
const UUID_RE =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

/** Body for PATCH /api/transactions/[id] — a discriminated action. */
export const updateTransactionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("assign"),
    companyId: z.string().regex(UUID_RE, "Invalid company id"),
  }),
  z.object({ action: z.literal("ignore") }),
  z.object({ action: z.literal("unmatch") }),
]);

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
