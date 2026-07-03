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
      <SelectTrigger className="w-44" aria-label="აირჩიეთ თვე">
        <SelectValue placeholder="აირჩიეთ თვე">
          {(value) => (value === "all" ? "ყველა თვე" : formatMonthLabel(value))}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">ყველა თვე</SelectItem>
        {months.map((month) => (
          <SelectItem key={month} value={month}>
            {formatMonthLabel(month)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
