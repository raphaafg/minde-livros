import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface RevealProps {
  children: ReactNode;
  /** Atraso em ms. Use para escalonar irmãos — mantenha abaixo de ~150ms. */
  delay?: number;
  className?: string;
}

/**
 * Revela o conteúdo quando ele entra na viewport.
 *
 * Movimento curto e único: 6px de deslocamento, sem repetição ao rolar de
 * volta. O objetivo é dar continuidade à leitura, não chamar atenção.
 *
 * Sob `prefers-reduced-motion` a regra global zera a duração e o conteúdo
 * simplesmente aparece — nada fica invisível.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        "transition-[opacity,transform] duration-page ease-enter",
        visible ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
