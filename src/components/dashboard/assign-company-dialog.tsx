"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCompanies } from "@/lib/query/hooks/use-companies";
import { useCompanySuggestions } from "@/lib/query/hooks/use-company-suggestions";
import { useUpdateTransaction } from "@/lib/query/hooks/use-update-transaction";
import type { TransactionWithCompany } from "@/lib/types/domain";
import { cn } from "@/lib/utils";

type Props = {
  transaction: TransactionWithCompany;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AssignCompanyDialog({
  transaction,
  open,
  onOpenChange,
}: Props) {
  const { data: companies } = useCompanies();
  const { data: suggestions, isLoading: suggestionsLoading } =
    useCompanySuggestions(transaction.sender_name ?? "", open);
  const { mutate, isPending } = useUpdateTransaction();

  const [companyId, setCompanyId] = useState<string>(
    transaction.matched_company_id ?? "",
  );

  function assign() {
    if (!companyId) return;
    mutate(
      { id: transaction.id, input: { action: "assign", companyId } },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>მიანიჭეთ კომპანიას</DialogTitle>
          <DialogDescription>
            {transaction.sender_name ?? "უცნობი გამგზავნი"} · ს/კ{" "}
            {transaction.sender_inn ?? "—"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium">
            შემოთავაზებები (სახელის მსგავსებით)
          </p>
          {suggestionsLoading ? (
            <p className="text-muted-foreground text-sm">ძებნა…</p>
          ) : suggestions && suggestions.length > 0 ? (
            <div className="flex flex-col gap-1">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCompanyId(s.id)}
                  className={cn(
                    "hover:bg-accent flex items-center justify-between rounded-md border px-3 py-2 text-left text-sm",
                    companyId === s.id && "border-primary",
                  )}
                >
                  <span>{s.name}</span>
                  <Badge variant="secondary">
                    {Math.round(s.similarity * 100)}%
                  </Badge>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              მსგავსი სახელი ვერ მოიძებნა.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium">
            ყველა კომპანია
          </p>
          <Select
            value={companyId}
            onValueChange={(next) => setCompanyId(next ?? "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="აირჩიეთ კომპანია">
                {(value) => {
                  const company = companies?.find((c) => c.id === value);
                  return company ? `${company.name} · ${company.tax_id}` : null;
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {companies?.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} · {c.tax_id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            გაუქმება
          </Button>
          <Button onClick={assign} disabled={!companyId || isPending}>
            {isPending ? "მიმდინარეობს…" : "მინიჭება"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
