export const SOLICITACAO_STATUS = [
  "pendente",
  "aceita",
  "comprada",
  "enviada",
  "entregue",
  "cancelada",
] as const;

export type SolicitacaoStatus = (typeof SOLICITACAO_STATUS)[number];

export const STATUS_LABELS: Record<SolicitacaoStatus, string> = {
  pendente: "Pendente",
  aceita: "Aceita",
  comprada: "Comprada",
  enviada: "Enviada",
  entregue: "Entregue",
  cancelada: "Cancelada",
};

/**
 * Cores derivadas de tokens do design system — a paleta bruta do Tailwind
 * (`yellow-500`, `blue-500`, …) não se adapta ao tema escuro.
 *
 * A cor é redundante por design: o badge sempre exibe o rótulo textual,
 * então nenhum estado depende exclusivamente de cor para ser compreendido.
 */
export const STATUS_COLORS: Record<SolicitacaoStatus, string> = {
  pendente: "bg-warning/10 text-warning border-warning/25",
  aceita: "bg-info/10 text-info border-info/25",
  comprada: "bg-status-purchased/10 text-status-purchased border-status-purchased/25",
  enviada: "bg-status-shipped/10 text-status-shipped border-status-shipped/25",
  entregue: "bg-success/10 text-success border-success/25",
  cancelada: "bg-muted text-muted-foreground border-border",
};

export interface DadosEntrega {
  nome_completo: string | null;
  telefone: string | null;
  endereco: Record<string, unknown> | null;
}
