"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMonthLabel } from "@/lib/utils/date";

type Props = {
  value: string; // "all" or "YYYY-MM"
  months: string[];
  onChange: (value: string) => void;
  loading?: boolean;
};

export function MonthSelector({ value, months, onChange, loading }: Props) {
  if (loading) return <Skeleton className="h-9 w-44" />;

  return (
    <Select value={value} onValueChange={(next) => onChange(next ?? "all")}>
      <SelectTrigger className="w-44" aria-label="Select month">
        <SelectValue placeholder="Select month" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All months</SelectItem>
        {months.map((month) => (
          <SelectItem key={month} value={month}>
            {formatMonthLabel(month)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
