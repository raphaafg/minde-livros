import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

const STEP_MS = 40;
const MAX_INDEX = 8;

interface StaggerItemProps {
  index: number;
  children: ReactNode;
  className?: string;
}

/**
 * Entrada escalonada de itens de lista.
 *
 * O atraso cresce 40ms por item e para no oitavo — listas longas não esperam
 * um segundo para o último card aparecer. Com `prefers-reduced-motion` a
 * duração global já cai para 1ms; o delay vira irrelevante.
 */
export function StaggerItem({ index, children, className }: StaggerItemProps) {
  const style: CSSProperties = {
    animationDelay: `${Math.min(index, MAX_INDEX) * STEP_MS}ms`,
  };

  return (
    <div className={cn("animate-fade-in-up-list", className)} style={style}>
      {children}
    </div>
  );
}
