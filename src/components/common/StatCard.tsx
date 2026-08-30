import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const toneClassName = {
  neutral: "text-muted-foreground",
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  highlight: "text-highlight",
} as const;

export interface StatCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  tone?: keyof typeof toneClassName;
  isLoading?: boolean;
  className?: string;
}

/**
 * Métrica única.
 *
 * O skeleton ocupa exatamente a caixa do valor final, então a chegada do dado
 * não desloca nada. Números usam `tabular-figures` para alinharem em coluna
 * e não "dançarem" quando atualizam.
 */
export function StatCard({ label, value, icon: Icon, tone = "neutral", isLoading, className }: StatCardProps) {
  return (
    <Card className={className}>
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          {isLoading ? (
            <Skeleton className="mt-2 h-7 w-14 sm:h-8" />
          ) : (
            <p className="tabular-figures mt-1 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              {value}
            </p>
          )}
        </div>
        {Icon && <Icon className={cn("size-5 shrink-0", toneClassName[tone])} aria-hidden="true" />}
      </CardContent>
    </Card>
  );
}
