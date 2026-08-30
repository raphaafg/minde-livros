import { BookOpen } from "lucide-react";

import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-24 w-16", // 64×96 — proporção ~2:3 de capa
  md: "h-28 w-20", // 80×112
} as const;

const px = {
  sm: { width: 64, height: 96 },
  md: { width: 80, height: 112 },
} as const;

interface BookCoverProps {
  src?: string | null;
  alt: string;
  size?: keyof typeof sizes;
  className?: string;
}

/**
 * Capa com espaço reservado.
 *
 * Sem URL a caixa continua lá — a lista não dança quando um item tem capa e o
 * vizinho não. `width`/`height` e `loading="lazy"` evitam o layout shift da
 * imagem ao chegar.
 */
export function BookCover({ src, alt, size = "md", className }: BookCoverProps) {
  const { width, height } = px[size];

  return (
    <div
      className={cn(
        "shrink-0 overflow-hidden rounded-md bg-muted",
        sizes[size],
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center" aria-hidden="true">
          <BookOpen className="size-6 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
