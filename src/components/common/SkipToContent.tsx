/**
 * Primeiro foco do teclado: pula a barra de navegação.
 *
 * Fica invisível até receber foco — não compete com o layout. O destino é
 * `main#conteudo` em cada página (incluindo o fallback de rota).
 */
export function SkipToContent() {
  return (
    <a
      href="#conteudo"
      className="sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-modal focus-visible:inline-flex focus-visible:h-auto focus-visible:w-auto focus-visible:overflow-visible focus-visible:rounded-md focus-visible:border focus-visible:bg-background focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-foreground focus-visible:shadow-md"
    >
      Ir para o conteúdo
    </a>
  );
}
