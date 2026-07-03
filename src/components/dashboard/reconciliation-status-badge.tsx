import { Badge } from "@/components/ui/badge";
import type { ReconciliationStatus } from "@/lib/types/domain";

const STYLES: Record<
  ReconciliationStatus,
  { label: string; className: string }
> = {
  paid: {
    label: "გადახდილი",
    className:
      "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  overpaid: {
    label: "ზედმეტად გადახდილი",
    className:
      "border-transparent bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  },
  underpaid: {
    label: "ნაკლებად გადახდილი",
    className:
      "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  missing: {
    label: "გადაუხდელი",
    className:
      "border-transparent bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  },
  unexpected: {
    label: "მოულოდნელი",
    className:
      "border-transparent bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  },
};

export function ReconciliationStatusBadge({ status }: { status: string }) {
  const style = STYLES[status as ReconciliationStatus];
  if (!style) return <Badge variant="outline">{status}</Badge>;
  return (
    <Badge variant="outline" className={style.className}>
      {style.label}
    </Badge>
  );
}
