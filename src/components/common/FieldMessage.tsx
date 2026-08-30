import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FieldMessageProps {
  id?: string;
  children?: ReactNode;
  tone?: "error" | "success" | "muted";
}

/**
 * Mensagem de campo com altura reservada.
 *
 * Sem isso, o primeiro erro empurra o restante do formulário. A linha vazia
 * ocupa o mesmo `min-h` da mensagem — a validação aparece, o layout não salta.
 */
export function FieldMessage({ id, children, tone = "error" }: FieldMessageProps) {
  return (
    <p
      id={id}
      role={tone === "error" && children ? "alert" : undefined}
      className={cn(
        "min-h-5 text-sm leading-5",
        children && "animate-fade-in",
        tone === "error" && "text-destructive",
        tone === "success" && "text-success",
        tone === "muted" && "text-muted-foreground",
      )}
    >
      {children}
    </p>
  );
}
