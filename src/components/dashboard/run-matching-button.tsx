"use client";

import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useRunMatching } from "@/lib/query/hooks/use-run-matching";

export function RunMatchingButton() {
  const { mutate, isPending } = useRunMatching();

  return (
    <Button className="cursor-pointer" onClick={() => mutate()} disabled={isPending}>
      <ChevronRight className="size-4" />
      {isPending ? "მიმდინარეობს…" : "დაკავშირების გაშვება"}
    </Button>
  );
}
