"use client";

import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useRunMatching } from "@/lib/query/hooks/use-run-matching";

export function RunMatchingButton() {
  const { mutate, isPending } = useRunMatching();

  return (
    <Button onClick={() => mutate()} disabled={isPending}>
      <Sparkles className="size-4" />
      {isPending ? "მიმდინარეობს…" : "დაკავშირების გაშვება"}
    </Button>
  );
}
