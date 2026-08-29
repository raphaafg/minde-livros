import { cn } from "@/lib/utils";

/**
 * Bloco de carregamento.
 *
 * Deve espelhar a dimensão e a posição do conteúdo real — um skeleton que não
 * reserva o espaço certo troca um problema (tela vazia) por outro (layout shift).
 *
 * Sob `prefers-reduced-motion` a animação encerra no primeiro frame e o bloco
 * fica estático, sem piscar.
 */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-skeleton rounded-md bg-muted", className)}
      {...props}
    />
  );
}

export { Skeleton };
