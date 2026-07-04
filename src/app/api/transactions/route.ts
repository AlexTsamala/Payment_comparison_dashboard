import { type NextRequest } from "next/server";

import { transactionFiltersSchema } from "@/lib/schemas/filters";
import { getTransactions } from "@/server/services/transactions.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAuthedUser())) return unauthorized();

    const sp = request.nextUrl.searchParams;
    const filters = transactionFiltersSchema.parse({
      status: sp.get("status") ?? undefined,
      month: sp.get("month") ?? undefined,
      search: sp.get("search") ?? undefined,
      sortBy: sp.get("sortBy") ?? undefined,
      sortDir: sp.get("sortDir") ?? undefined,
      page: sp.get("page") ?? undefined,
    });

    return json(await getTransactions(filters));
  } catch (error) {
    return handleError(error);
  }
}
