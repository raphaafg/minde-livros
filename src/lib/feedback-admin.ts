export interface FeedbackReadPatch {
  lido: boolean;
  lido_em: string | null;
}

/** Escapa curingas sem remover pontos e arrobas necessários para buscar e-mails. */
export function feedbackSearchTerm(value: string): string {
  return value
    .trim()
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/_/g, "\\_")
    .replace(/[",()]/g, " ");
}

/** Mantém o estado e a data da análise sempre coerentes. */
export function feedbackReadPatch(lido: boolean, at = new Date()): FeedbackReadPatch {
  return {
    lido,
    lido_em: lido ? at.toISOString() : null,
  };
}
