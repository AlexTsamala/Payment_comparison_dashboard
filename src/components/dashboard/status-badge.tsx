import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TransactionStatus } from "@/lib/types/database.types";

const STYLES: Record<TransactionStatus, { label: string; className: string }> =
  {
    matched: {
      label: "დაკავშირებული",
      className:
        "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    },
    unmatched: {
      label: "დაუკავშირებელი",
      className:
        "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    },
    ignored: {
      label: "იგნორირებული",
      className:
        "border-transparent bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    },
  };

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const { label, className } = STYLES[status];
  return (
    <Badge variant="outline" className={cn(className)}>
      {label}
    </Badge>
  );
}
