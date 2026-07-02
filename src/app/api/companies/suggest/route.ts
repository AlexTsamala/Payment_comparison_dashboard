import { type NextRequest } from "next/server";

import { suggestCompanies } from "@/server/services/companies.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAuthedUser())) return unauthorized();

    const query = request.nextUrl.searchParams.get("q") ?? "";
    if (!query.trim()) return json([]);

    return json(await suggestCompanies(query));
  } catch (error) {
    return handleError(error);
  }
}
