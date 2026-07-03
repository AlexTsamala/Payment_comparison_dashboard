import { Download } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

/** Downloads the expected-vs-actual report for a month as CSV. */
export function ExportCsvButton({ month }: { month: string }) {
  return (
    <a
      href={`/api/reconciliation/export?month=${encodeURIComponent(month)}`}
      download
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <Download className="size-4" />
      CSV ექსპორტი
    </a>
  );
}
