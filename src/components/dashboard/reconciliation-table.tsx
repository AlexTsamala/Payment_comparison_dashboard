"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ReconciliationStatusBadge } from "@/components/dashboard/reconciliation-status-badge";
import { useReconciliation } from "@/lib/query/hooks/use-reconciliation";
import { formatCurrency } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

const COLS = 5;

function DifferenceCell({ value }: { value: number }) {
  const cls =
    value > 0
      ? "text-sky-600 dark:text-sky-400"
      : value < 0
        ? "text-red-600 dark:text-red-400"
        : "text-muted-foreground";
  const sign = value > 0 ? "+" : "";
  return (
    <span className={cn("tabular-nums", cls)}>
      {sign}
      {formatCurrency(value)}
    </span>
  );
}

export function ReconciliationTable({ month }: { month: string }) {
  const { data, isLoading, isError, error } = useReconciliation(month);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>კომპანია</TableHead>
            <TableHead className="text-right">მოსალოდნელი</TableHead>
            <TableHead className="text-right">ფაქტობრივი</TableHead>
            <TableHead className="text-right">სხვაობა</TableHead>
            <TableHead>სტატუსი</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isError ? (
            <TableRow>
              <TableCell
                colSpan={COLS}
                className="text-destructive py-8 text-center"
              >
                შედარების ჩატვირთვა ვერ მოხერხდა: {error.message}
              </TableCell>
            </TableRow>
          ) : isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <TableRow key={i}>
                {Array.from({ length: COLS }).map((_, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : !data || data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={COLS}
                className="text-muted-foreground py-8 text-center"
              >
                ამ თვისთვის მოსალოდნელი ან ფაქტობრივი გადახდები არ არის.
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
              <TableRow key={row.company_id}>
                <TableCell>
                  <div className="font-medium">{row.company_name}</div>
                  {row.has_paused_or_ended_this_month ? (
                    <div className="text-muted-foreground text-xs">
                      კონტრაქტი შეჩერდა/დასრულდა ამ თვეში
                    </div>
                  ) : null}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(row.expected)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(row.actual)}
                  {row.matched_tx_count > 1 ? (
                    <span className="text-muted-foreground ml-1 text-xs">
                      ({row.matched_tx_count})
                    </span>
                  ) : null}
                </TableCell>
                <TableCell className="text-right">
                  <DifferenceCell value={row.difference} />
                </TableCell>
                <TableCell>
                  <ReconciliationStatusBadge status={row.status} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
