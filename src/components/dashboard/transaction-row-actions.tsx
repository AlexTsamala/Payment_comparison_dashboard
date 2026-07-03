"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AssignCompanyDialog } from "@/components/dashboard/assign-company-dialog";
import { useUpdateTransaction } from "@/lib/query/hooks/use-update-transaction";
import type { TransactionWithCompany } from "@/lib/types/domain";

export function TransactionRowActions({
  transaction,
}: {
  transaction: TransactionWithCompany;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { mutate } = useUpdateTransaction();
  const { status, id } = transaction;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="hover:bg-accent inline-flex size-8 items-center justify-center rounded-md"
          aria-label="მოქმედებები"
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setDialogOpen(true)}>
            {status === "matched" ? "ხელახლა მინიჭება" : "კომპანიის მინიჭება"}
          </DropdownMenuItem>
          {status !== "ignored" ? (
            <DropdownMenuItem
              onClick={() => mutate({ id, input: { action: "ignore" } })}
            >
              იგნორირება
            </DropdownMenuItem>
          ) : null}
          {status !== "unmatched" ? (
            <DropdownMenuItem
              onClick={() => mutate({ id, input: { action: "unmatch" } })}
            >
              {status === "ignored" ? "აღდგენა" : "კავშირის გაუქმება"}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      {dialogOpen ? (
        <AssignCompanyDialog
          key={id}
          transaction={transaction}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />
      ) : null}
    </>
  );
}
