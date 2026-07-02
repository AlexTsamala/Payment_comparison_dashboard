"use client";

import { Search } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import type { TransactionStatusFilter } from "@/lib/schemas/filters";

type Props = {
  status: TransactionStatusFilter;
  onStatusChange: (status: TransactionStatusFilter) => void;
  search: string;
  onSearchChange: (search: string) => void;
};

const STATUS_OPTIONS: { value: TransactionStatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "matched", label: "Matched" },
  { value: "unmatched", label: "Unmatched" },
  { value: "ignored", label: "Ignored" },
];

export function FilterBar({
  status,
  onStatusChange,
  search,
  onSearchChange,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={status}
        onValueChange={(next) =>
          onStatusChange((next ?? "all") as TransactionStatusFilter)
        }
      >
        <SelectTrigger className="w-40" aria-label="Filter by status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="relative w-full sm:w-64">
        <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search sender, INN, purpose…"
          className="pl-8"
          aria-label="Search transactions"
        />
      </div>
    </div>
  );
}
