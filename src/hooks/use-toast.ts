import type { ReactNode } from "react";
import { toast as sonner } from "sonner";

/**
 * Adaptador de notificações.
 *
 * O projeto rodava DOIS sistemas de toast ao mesmo tempo — o `Toaster` do
 * shadcn (Radix) e o Sonner — com componentes escolhendo um ou outro.
 * A Fase 5 consolidou tudo no Sonner.
 *
 * Este módulo preserva a assinatura `toast({ title, description, variant })`
 * usada em ~30 pontos, evitando reescrevê-los um a um. Código novo pode
 * importar `toast` diretamente de `sonner` e usar a API nativa.
 */
type ToastVariant = "default" | "destructive" | "success" | "warning";

export interface ToastInput {
  title?: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  duration?: number;
}

// Erros precisam de tempo de leitura; confirmações podem sair de cena antes.
const DURATION_DEFAULT = 4000;
const DURATION_ERROR = 8000;

export function toast({ title, description, variant = "default", duration }: ToastInput) {
  const message = title ?? description ?? "";
  const options = {
    // Quando só há `description`, ela vira a mensagem principal em vez de
    // gerar um toast com título vazio.
    description: title ? description : undefined,
    duration: duration ?? (variant === "destructive" ? DURATION_ERROR : DURATION_DEFAULT),
  };

  switch (variant) {
    case "destructive":
      return sonner.error(message, options);
    case "success":
      return sonner.success(message, options);
    case "warning":
      return sonner.warning(message, options);
    default:
      return sonner(message, options);
  }
}

export function useToast() {
  return { toast, dismiss: sonner.dismiss };
}
