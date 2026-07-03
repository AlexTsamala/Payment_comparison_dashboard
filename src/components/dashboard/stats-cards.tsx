"use client";

import { useStats } from "@/lib/query/hooks/use-stats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatPercent } from "@/lib/utils/format";

function StatCard({
  label,
  primary,
  secondary,
}: {
  label: string;
  primary: string;
  secondary: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tabular-nums">{primary}</div>
        <p className="text-muted-foreground mt-1 text-xs">{secondary}</p>
      </CardContent>
    </Card>
  );
}

export function StatsCards({ month }: { month: string }) {
  const { data, isLoading, isError, error } = useStats(month);

  if (isError) {
    return (
      <p className="text-destructive text-sm" role="alert">
        სტატისტიკის ჩატვირთვა ვერ მოხერხდა: {error.message}
      </p>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="სულ ტრანზაქცია"
        primary={String(data.total_count)}
        secondary={formatCurrency(data.total_amount)}
      />
      <StatCard
        label="დაკავშირებული"
        primary={String(data.matched_count)}
        secondary={formatCurrency(data.matched_amount)}
      />
      <StatCard
        label="დაუკავშირებელი"
        primary={String(data.unmatched_count)}
        secondary={formatCurrency(data.unmatched_amount)}
      />
      <StatCard
        label="დაკავშირების მაჩვენებელი"
        primary={formatPercent(data.match_rate)}
        secondary={
          data.ignored_count > 0
            ? `${data.ignored_count} იგნორირებული`
            : "დაკავშ. / (დაკავშ. + დაუკავშ.)"
        }
      />
    </div>
  );
}
