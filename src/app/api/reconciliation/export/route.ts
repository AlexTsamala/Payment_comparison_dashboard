import { type NextRequest } from "next/server";

import { monthParamSchema } from "@/lib/schemas/filters";
import { getMonthlyReconciliation } from "@/server/services/reconciliation.service";
import { getAuthedUser } from "@/server/auth";
import { handleError, unauthorized } from "@/lib/api/http";
import { toCsv } from "@/lib/utils/csv";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAuthedUser())) return unauthorized();

    const { month } = monthParamSchema.parse({
      month: request.nextUrl.searchParams.get("month") ?? undefined,
    });

    const rows = await getMonthlyReconciliation(month);
    const csv = toCsv(
      [
        "კომპანია",
        "ს/კ",
        "მოსალოდნელი",
        "ფაქტობრივი",
        "სხვაობა",
        "დაკავშირებული ტრანზაქციები",
        "სტატუსი",
        "კონტრაქტი შეჩერდა/დასრულდა ამ თვეში",
      ],
      rows.map((r) => [
        r.company_name,
        r.tax_id,
        r.expected,
        r.actual,
        r.difference,
        r.matched_tx_count,
        r.status,
        r.has_paused_or_ended_this_month,
      ]),
    );

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="reconciliation-${month}.csv"`,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
