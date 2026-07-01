import { getAvailableMonths } from "@/server/services/meta.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await getAuthedUser())) return unauthorized();
    return json(await getAvailableMonths());
  } catch (error) {
    return handleError(error);
  }
}
