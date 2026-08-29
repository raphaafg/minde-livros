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

export const STATUS_COLORS: Record<SolicitacaoStatus, string> = {
  pendente: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  aceita: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  comprada: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  enviada: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  entregue: "bg-green-500/10 text-green-600 border-green-500/20",
  cancelada: "bg-muted text-muted-foreground border-border",
};

export interface DadosEntrega {
  nome_completo: string | null;
  telefone: string | null;
  endereco: Record<string, unknown> | null;
}
