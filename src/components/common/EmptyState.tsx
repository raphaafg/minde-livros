import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  /** Uma frase, no tom do domínio. Evite "Nenhum dado encontrado". */
  title: string;
  /** Contexto curto: por que está vazio ou o que fazer a seguir. */
  description?: string;
  /** Ação principal — no máximo uma. */
  action?: ReactNode;
  className?: string;
}

/**
 * Ausência de dados tratada como estado legítimo, não como tela quebrada.
 *
 * Substitui as 11 implementações ad-hoc que existiam antes da Fase 5.
 * Para falhas de carregamento use `ErrorState`: dizer "você ainda não tem
 * solicitações" quando a rede caiu é informação errada.
 */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex animate-fade-in flex-col items-center justify-center px-6 py-14 text-center",
        className,
      )}
    >
      {Icon && (
        <span className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <p className="text-base font-medium text-foreground">{title}</p>
      {description && (
        <p className="measure mx-auto mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
