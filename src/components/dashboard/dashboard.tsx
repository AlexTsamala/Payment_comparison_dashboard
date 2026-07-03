"use client";

import { useMemo, useState } from "react";

import { useAvailableMonths } from "@/lib/query/hooks/use-available-months";
import { MonthSelector } from "@/components/dashboard/month-selector";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { TransactionsTable } from "@/components/dashboard/transactions-table";
import { ReconciliationTable } from "@/components/dashboard/reconciliation-table";
import { RunMatchingButton } from "@/components/dashboard/run-matching-button";
import { ExportCsvButton } from "@/components/dashboard/export-csv-button";
import { formatMonthLabel } from "@/lib/utils/date";
import type {
  TransactionFilters,
  TransactionStatusFilter,
} from "@/lib/schemas/filters";

type SortField = TransactionFilters["sortBy"];

export function Dashboard() {
  const { data: months, isLoading: monthsLoading } = useAvailableMonths();

  const [selected, setSelected] = useState<string | null>(null);
  const latestMonth =
    months && months.length > 0 ? months[months.length - 1] : "all";
  const activeMonth = selected ?? latestMonth;

  const [status, setStatus] = useState<TransactionStatusFilter>("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("entry_date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filters: TransactionFilters = useMemo(
    () => ({
      status,
      month: activeMonth,
      search: search.trim() || undefined,
      sortBy,
      sortDir,
    }),
    [status, activeMonth, search, sortBy, sortDir],
  );

  function toggleSort(field: SortField) {
    if (field === sortBy) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthSelector
          value={activeMonth}
          months={months ?? []}
          onChange={setSelected}
          loading={monthsLoading}
        />
        <RunMatchingButton />
      </div>

      <StatsCards month={activeMonth} />

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">მოსალოდნელი და ფაქტობრივი</h2>
          {activeMonth !== "all" ? (
            <ExportCsvButton month={activeMonth} />
          ) : null}
        </div>
        {activeMonth === "all" ? (
          <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
            აირჩიეთ კონკრეტული თვე, რომ შეადაროთ კონტრაქტით მოსალოდნელი და
            ფაქტობრივად მიღებული თანხები.
          </p>
        ) : (
          <>
            <p className="text-muted-foreground text-sm">
              {formatMonthLabel(activeMonth)} — მოსალოდნელი თანხები ასახავს თვის
              განმავლობაში აქტიურ კონტრაქტებს.
            </p>
            <ReconciliationTable month={activeMonth} />
          </>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">ტრანზაქციები</h2>
          <FilterBar
            status={status}
            onStatusChange={setStatus}
            search={search}
            onSearchChange={setSearch}
          />
        </div>
        <TransactionsTable filters={filters} onToggleSort={toggleSort} />
      </section>
    </div>
  );
}
