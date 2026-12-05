export interface FeedbackReadPatch {
  lido: boolean;
  lido_em: string | null;
}

/** Mantém o estado e a data da análise sempre coerentes. */
export function feedbackReadPatch(lido: boolean, at = new Date()): FeedbackReadPatch {
  return {
    lido,
    lido_em: lido ? at.toISOString() : null,
  };
}
