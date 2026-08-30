import Header from "@/components/Header";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Fallback de rota lazy.
 *
 * O header fica montado para a navegação não “piscar” a barra. O resto espelha
 * um PageHeader + duas caixas — o mesmo ritmo das páginas internas, não uma
 * tela em branco nem um spinner full-screen.
 */
export function RouteFallback() {
  return (
    <div className="min-h-screen bg-background" role="status" aria-busy="true">
      <span className="sr-only">Carregando página</span>
      <Header />
      <main id="conteudo">
        <div className="container mx-auto border-b pb-10 pt-28 md:pb-12 md:pt-32">
          <Skeleton className="h-10 w-56 max-w-full" />
          <Skeleton className="mt-3 h-5 w-96 max-w-full" />
        </div>
        <div className="container mx-auto py-12">
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        </div>
      </main>
    </div>
  );
}

/** Auth não tem header — o fallback genérico faria a barra aparecer e sumir. */
export function AuthFallback() {
  return (
    <main
      id="conteudo"
      className="flex min-h-screen items-center justify-center bg-background p-4"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Carregando</span>
      <Skeleton className="h-96 w-full max-w-md rounded-xl" />
    </main>
  );
}
