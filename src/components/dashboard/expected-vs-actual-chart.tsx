"use client";

import { useReconciliation } from "@/lib/query/hooks/use-reconciliation";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils/format";

export function ExpectedVsActualChart({ month }: { month: string }) {
  const { data, isLoading, isError } = useReconciliation(month);

  if (isError) return null;
  if (isLoading || !data)
    return <Skeleton className="h-56 w-full rounded-lg" />;
  if (data.length === 0) return null;

  const max = Math.max(1, ...data.flatMap((r) => [r.expected, r.actual]));

  return (
    <div className="rounded-lg border p-4">
      <div className="text-muted-foreground mb-4 flex items-center gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="bg-muted-foreground/40 size-2.5 rounded-[3px]" />
          მოსალოდნელი
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-primary size-2.5 rounded-[3px]" />
          ფაქტობრივი
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {data.map((r) => (
          <li
            key={r.company_id}
            className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3"
          >
            <span className="truncate text-sm" title={r.company_name}>
              {r.company_name}
            </span>
            <div className="flex flex-col gap-1">
              <div
                className="bg-muted h-2.5 overflow-hidden rounded-full"
                title={`მოსალოდნელი: ${formatCurrency(r.expected)}`}
              >
                <div
                  className="bg-muted-foreground/40 h-full rounded-full"
                  style={{ width: `${(r.expected / max) * 100}%` }}
                />
              </div>
              <div
                className="bg-muted h-2.5 overflow-hidden rounded-full"
                title={`ფაქტობრივი: ${formatCurrency(r.actual)}`}
              >
                <div
                  className="bg-primary h-full rounded-full"
                  style={{ width: `${(r.actual / max) * 100}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
