import { runMatching } from "@/server/services/matching.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, json, unauthorized } from "@/lib/api/http";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    if (!(await getAuthedUser())) return unauthorized();
    const matched = await runMatching();
    return json({ matched });
  } catch (error) {
    return handleError(error);
  }
}
