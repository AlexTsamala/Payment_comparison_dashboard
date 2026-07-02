import { type NextRequest } from "next/server";

import { updateTransactionSchema } from "@/lib/schemas/mutations";
import { updateTransaction } from "@/server/services/transactions.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!(await getAuthedUser())) return unauthorized();

    const { id } = await params;
    const body = updateTransactionSchema.parse(await request.json());
    await updateTransaction(id, body);

    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
