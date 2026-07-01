import { type NextRequest } from "next/server";

import { monthFilterSchema } from "@/lib/schemas/filters";
import { getMonthlyStats } from "@/server/services/stats.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAuthedUser())) return unauthorized();

    const month = monthFilterSchema.parse(
      request.nextUrl.searchParams.get("month") ?? "all",
    );

    return json(await getMonthlyStats(month));
  } catch (error) {
    return handleError(error);
  }
}
