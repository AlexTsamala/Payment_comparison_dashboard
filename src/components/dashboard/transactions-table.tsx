"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TransactionRowActions } from "@/components/dashboard/transaction-row-actions";
import { useTransactions } from "@/lib/query/hooks/use-transactions";
import { PAGE_SIZE, type TransactionFilters } from "@/lib/schemas/filters";
import { formatCurrency, formatDate } from "@/lib/utils/format";

type SortField = TransactionFilters["sortBy"];

type Props = {
  filters: TransactionFilters;
  onToggleSort: (field: SortField) => void;
  onPageChange: (page: number) => void;
};

function SortHeader({
  label,
  field,
  filters,
  onToggleSort,
  className,
}: {
  label: string;
  field: SortField;
  filters: TransactionFilters;
  onToggleSort: (field: SortField) => void;
  className?: string;
}) {
  const active = filters.sortBy === field;
  const Icon = active
    ? filters.sortDir === "asc"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={() => onToggleSort(field)}
      className={`hover:text-foreground inline-flex items-center gap-1 ${className ?? ""}`}
    >
      {label}
      <Icon className="size-3.5" />
    </button>
  );
}

const COLS = 8;

export function TransactionsTable({
  filters,
  onToggleSort,
  onPageChange,
}: Props) {
  const { data, isLoading, isError, error, isFetching } =
    useTransactions(filters);

  const rows = data?.rows ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <SortHeader
                  label="თარიღი"
                  field="entry_date"
                  filters={filters}
                  onToggleSort={onToggleSort}
                />
              </TableHead>
              <TableHead>გამგზავნი</TableHead>
              <TableHead>ს/კ</TableHead>
              <TableHead className="text-right">
                <SortHeader
                  label="თანხა"
                  field="amount"
                  filters={filters}
                  onToggleSort={onToggleSort}
                  className="justify-end"
                />
              </TableHead>
              <TableHead>სტატუსი</TableHead>
              <TableHead>დაკავშირებული კომპანია</TableHead>
              <TableHead>დანიშნულება</TableHead>
              <TableHead className="bg-background sticky right-0 z-10 border-l text-right">
                მოქმედებები
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isError ? (
              <TableRow>
                <TableCell
                  colSpan={COLS}
                  className="text-destructive py-8 text-center"
                >
                  ტრანზაქციების ჩატვირთვა ვერ მოხერხდა: {error.message}
                </TableCell>
              </TableRow>
            ) : isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: COLS }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={COLS}
                  className="text-muted-foreground py-8 text-center"
                >
                  ამ ფილტრებით ტრანზაქცია ვერ მოიძებნა.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((tx) => (
                <TableRow
                  key={tx.id}
                  className={isFetching ? "opacity-60" : ""}
                >
                  <TableCell className="whitespace-nowrap">
                    {formatDate(tx.entry_date)}
                  </TableCell>
                  <TableCell
                    className="max-w-52 truncate"
                    title={tx.sender_name ?? ""}
                  >
                    {tx.sender_name ?? "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {tx.sender_inn ?? "—"}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    {formatCurrency(tx.amount, tx.currency)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tx.status} />
                  </TableCell>
                  <TableCell className="max-w-52 truncate">
                    {tx.matched_company?.name ?? (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell
                    className="text-muted-foreground max-w-72 truncate"
                    title={tx.purpose ?? ""}
                  >
                    {tx.purpose ?? "—"}
                  </TableCell>
                  <TableCell className="bg-background sticky right-0 z-10 border-l text-right">
                    <TransactionRowActions transaction={tx} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">სულ: {total}</span>
        {totalPages > 1 ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={filters.page <= 1}
              onClick={() => onPageChange(filters.page - 1)}
            >
              <ChevronLeft className="size-4" />
              წინა
            </Button>
            <span className="text-muted-foreground">
              გვ. {filters.page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={filters.page >= totalPages}
              onClick={() => onPageChange(filters.page + 1)}
            >
              შემდეგი
              <ChevronRight className="size-4" />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
