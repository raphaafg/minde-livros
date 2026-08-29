import { cn } from "@/lib/utils";

/**
 * Estilo compartilhado por Input, Textarea e SelectTrigger.
 *
 * Estados cobertos: idle, hover, focus, filled, disabled e error.
 *
 * O anel de foco aparece instantaneamente, sem transição: foco precisa de
 * feedback imediato, e `ring` é box-shadow — animá-lo não compensa.
 * O estado de erro vem de `aria-invalid`, que o `FormControl` já aplica
 * quando o React Hook Form registra uma falha de validação.
 */
export const fieldClassName = cn(
  "flex w-full rounded-md border border-input bg-background text-foreground",
  "transition-[border-color] duration-fast ease-standard",
  "placeholder:text-muted-foreground",
  "hover:border-foreground/20",
  "focus-visible:outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25",
  "aria-[invalid=true]:border-destructive aria-[invalid=true]:hover:border-destructive",
  "aria-[invalid=true]:focus-visible:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/25",
  "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-70",
);
