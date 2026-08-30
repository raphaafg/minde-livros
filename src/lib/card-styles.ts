/**
 * Hover de card em lista.
 *
 * Um pixel e sombra xs. `shadow-lg` no hover era um salto — profundidade
 * deve insinuar, não anunciar.
 */
export const interactiveCardClassName =
  "transition-[border-color,box-shadow,transform] duration-fast ease-standard hover:-translate-y-px hover:border-foreground/12 hover:shadow-sm";

/** Quatro métricas: 2×2 no telefone, uma linha a partir de `lg`. */
export const statsGridClassName = "mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4";
