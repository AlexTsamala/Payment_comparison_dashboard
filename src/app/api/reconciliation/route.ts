import { type NextRequest } from "next/server";

import { monthParamSchema } from "@/lib/schemas/filters";
import { getMonthlyReconciliation } from "@/server/services/reconciliation.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAuthedUser())) return unauthorized();

    const { month } = monthParamSchema.parse({
      month: request.nextUrl.searchParams.get("month") ?? undefined,
    });

    return json(await getMonthlyReconciliation(month));
  } catch (error) {
    return handleError(error);
  }
}
