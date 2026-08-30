import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Largura do texto — alinhe com o conteúdo da página. */
  containerClassName?: string;
}

/**
 * Cabeçalho de página interna.
 *
 * Substitui as faixas `bg-hero-gradient` (azul saturado, texto branco, ícone
 * gigante). A Home já saiu desse padrão no 5.3; as demais páginas passam a
 * usar a mesma hierarquia: título em semibold, subtítulo muted, espaço.
 */
export function PageHeader({
  title,
  description,
  children,
  className,
  containerClassName,
}: PageHeaderProps) {
  return (
    <header className={cn("border-b pb-10 pt-28 md:pb-12 md:pt-32", className)}>
      <div className={cn("container mx-auto", containerClassName)}>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="measure mt-3 text-lg leading-relaxed text-muted-foreground">{description}</p>
        )}
        {children}
      </div>
    </header>
  );
}
