import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const spinnerSizes = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
  xl: "size-6",
} as const;

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: keyof typeof spinnerSizes;
  /** Texto lido por leitores de tela. Use `null` quando o contexto já anuncia o estado. */
  label?: string | null;
}

/**
 * Indicador de atividade indeterminada.
 *
 * Herda a cor do contexto (`text-current`), então funciona dentro de qualquer
 * variante de botão sem ajuste. Continua girando sob `prefers-reduced-motion`,
 * apenas mais devagar — sem ele o usuário perderia o sinal de que algo acontece.
 */
export function Spinner({ size = "md", label = "Carregando", className, ...props }: SpinnerProps) {
  return (
    <span
      role="status"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      {...props}
    >
      <Loader2 className={cn("animate-spin text-current", spinnerSizes[size])} aria-hidden="true" />
      {label !== null && <span className="sr-only">{label}</span>}
    </span>
  );
}
