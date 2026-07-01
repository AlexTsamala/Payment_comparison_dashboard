"use client";

import { useState } from "react";

import { useAvailableMonths } from "@/lib/query/hooks/use-available-months";
import { MonthSelector } from "@/components/dashboard/month-selector";
import { StatsCards } from "@/components/dashboard/stats-cards";

export function Dashboard() {
  const { data: months, isLoading: monthsLoading } = useAvailableMonths();

  // `null` = "no explicit choice yet" -> fall back to the latest month.
  // Derived during render (no effect) so there's no extra re-render.
  const [selected, setSelected] = useState<string | null>(null);
  const latestMonth =
    months && months.length > 0 ? months[months.length - 1] : "all";
  const activeMonth = selected ?? latestMonth;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthSelector
          value={activeMonth}
          months={months ?? []}
          onChange={setSelected}
          loading={monthsLoading}
        />
      </div>

      <StatsCards month={activeMonth} />
    </div>
  );
}
