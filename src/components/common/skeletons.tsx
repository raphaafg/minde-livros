import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Esqueletos de carregamento.
 *
 * Cada um espelha a estrutura real do conteúdo que substitui — mesma altura,
 * mesmas colunas, mesma posição. Um esqueleto genérico troca a tela em branco
 * por outro salto de layout quando o dado chega.
 *
 * O contêiner externo carrega `aria-busy` e um rótulo em `sr-only`, para que
 * leitores de tela também saibam que há carregamento em andamento.
 */
function LoadingRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Espelha os cards de métrica dos dashboards. */
export function StatsRowSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <LoadingRegion
      label="Carregando resumo"
      className={cn("grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4", className)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          <CardContent className="flex items-start justify-between gap-3 p-5">
            <div className="w-full">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-3 h-8 w-12" />
            </div>
            <Skeleton className="size-5 rounded" />
          </CardContent>
        </Card>
      ))}
    </LoadingRegion>
  );
}

/** Espelha `ConsumerRequestCard` / `DonorRequestCard`: capa 80×112, título, badge e rodapé. */
export function RequestCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Skeleton className="h-28 w-20 shrink-0 rounded" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-10 w-full rounded-md" />
      </CardContent>
    </Card>
  );
}

export function RequestGridSkeleton({
  count = 4,
  columns = 2,
}: {
  count?: number;
  /** Deve espelhar a grade da lista real, senão o conteúdo reflui ao chegar. */
  columns?: 2 | 3;
}) {
  return (
    <LoadingRegion
      label="Carregando solicitações"
      className={cn(
        "grid gap-4",
        columns === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2",
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <RequestCardSkeleton key={index} />
      ))}
    </LoadingRegion>
  );
}

/**
 * Resultados da busca de livros. Mesma grade e mesma altura de card que
 * `BookSearchCard`, então a lista real ocupa o lugar sem empurrar a página.
 */
export function BookResultsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <LoadingRegion label="Buscando livros" className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <RequestCardSkeleton key={index} />
      ))}
    </LoadingRegion>
  );
}

/** Espelha uma lista de linhas com título, subtítulo e ação à direita. */
export function ListRowsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <LoadingRegion label="Carregando lista" className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          <CardContent className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-48 max-w-full" />
              <Skeleton className="h-3 w-32 max-w-full" />
            </div>
            <Skeleton className="h-9 w-24 shrink-0 rounded-md" />
          </CardContent>
        </Card>
      ))}
    </LoadingRegion>
  );
}

/** Espelha um bloco de formulário: rótulo curto sobre campo de 40px. */
export function FormFieldsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <LoadingRegion label="Carregando formulário" className="space-y-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      ))}
    </LoadingRegion>
  );
}
