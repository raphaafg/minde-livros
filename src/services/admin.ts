import { supabase } from "@/integrations/supabase/client";
import type { Solicitacao } from "@/services/solicitacoes";
import type { Tables } from "@/integrations/supabase/types";
import { assertFullExportAllowed, readPrivacySettings } from "@/lib/privacy";
import { feedbackReadPatch } from "@/lib/feedback-admin";

export interface UsuarioAdmin {
  user_id: string;
  email: string;
  nome_completo: string | null;
  tipo_usuario: string;
  is_admin: boolean;
  perfil_completo: boolean;
  bloqueado_em: string | null;
  bloqueio_motivo: string | null;
  created_at: string;
}

export interface AuditEntry {
  id: string;
  evento: string;
  ator_id: string | null;
  ator_nome: string | null;
  ator_email: string | null;
  alvo_tipo: string;
  alvo_id: string;
  payload: Record<string, unknown> | null;
  created_at: string;
}

export interface ParticipanteResumo {
  user_id: string;
  nome_completo: string | null;
  email: string;
}

export async function fetchUsuariosAdmin(
  offset = 0,
  limit = 50,
  busca?: string
): Promise<{ total: number; usuarios: UsuarioAdmin[] }> {
  const { data, error } = await supabase.rpc("listar_usuarios_admin", {
    p_limite: limit,
    p_offset: offset,
    p_busca: busca?.trim() || null,
  });
  if (error) throw error;
  const parsed = data as unknown as { total: number; usuarios: UsuarioAdmin[] };
  return { total: parsed.total, usuarios: parsed.usuarios ?? [] };
}

export async function fetchAuditoriaAdmin(
  offset = 0,
  limit = 100,
  evento?: string
): Promise<{ total: number; eventos: AuditEntry[] }> {
  const { data, error } = await supabase.rpc("listar_auditoria_admin", {
    p_limite: limit,
    p_offset: offset,
    p_evento: evento?.trim() || null,
  });
  if (error) throw error;
  const parsed = data as unknown as { total: number; eventos: AuditEntry[] };
  return { total: parsed.total, eventos: parsed.eventos ?? [] };
}

export async function bloquearConta(userId: string, motivo: string) {
  return supabase.rpc("bloquear_conta_admin", {
    p_user_id: userId,
    p_motivo: motivo,
  });
}

export async function desbloquearConta(userId: string) {
  return supabase.rpc("desbloquear_conta_admin", { p_user_id: userId });
}

export type FeedbackAdmin = Tables<"feedbacks">;

export interface FeedbackAdminFilters {
  offset?: number;
  limit?: number;
  busca?: string;
  somenteComFoto?: boolean;
}

export async function fetchFeedbacksAdmin({
  offset = 0,
  limit = 20,
  busca,
  somenteComFoto = false,
}: FeedbackAdminFilters = {}): Promise<{ totalFiltrado: number; feedbacks: FeedbackAdmin[] }> {
  let query = supabase
    .from("feedbacks")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  const termo = busca?.trim();
  if (termo) {
    // Escape de curingas do ILIKE e dos caracteres reservados da sintaxe OR do PostgREST.
    const seguro = termo
      .replace(/\\/g, "\\\\")
      .replace(/%/g, "\\%")
      .replace(/_/g, "\\_")
      .replace(/[",().]/g, " ");
    query = query.or(`nome.ilike.%${seguro}%,email.ilike.%${seguro}%`);
  }
  if (somenteComFoto) query = query.not("foto_path", "is", null);

  const { data, error, count } = await query.range(offset, offset + limit - 1);
  if (error) throw error;
  return { totalFiltrado: count ?? 0, feedbacks: data ?? [] };
}

export async function countFeedbacksAdmin(): Promise<number> {
  const { count, error } = await supabase
    .from("feedbacks")
    .select("id", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}

export async function setFeedbackLido(id: string, lido: boolean): Promise<FeedbackReadResult> {
  const { data, error } = await supabase
    .from("feedbacks")
    .update(feedbackReadPatch(lido))
    .eq("id", id)
    .select("id, lido, lido_em")
    .single();
  if (error) throw error;
  return data;
}

export interface FeedbackReadResult {
  id: string;
  lido: boolean;
  lido_em: string | null;
}

export async function excluirFeedbackAdmin(feedback: Pick<FeedbackAdmin, "id" | "foto_path">) {
  const { error } = await supabase.from("feedbacks").delete().eq("id", feedback.id);
  if (error) throw error;

  if (feedback.foto_path) {
    const { error: fotoError } = await supabase.storage
      .from("feedback-fotos")
      .remove([feedback.foto_path]);
    // O registro já foi excluído; informe a falha de limpeza sem fingir que a exclusão falhou.
    if (fotoError) return { fotoRemovida: false };
  }
  return { fotoRemovida: true };
}

export async function createFeedbackPhotoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("feedback-fotos")
    .createSignedUrl(path, 5 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function fetchParticipantes(
  userIds: string[]
): Promise<Map<string, ParticipanteResumo>> {
  const unique = [...new Set(userIds.filter(Boolean))];
  const map = new Map<string, ParticipanteResumo>();
  if (unique.length === 0) return map;

  const { data, error } = await supabase
    .from("profiles")
    .select("user_id, nome_completo, email")
    .in("user_id", unique);

  if (error) throw error;
  for (const p of data ?? []) {
    map.set(p.user_id, p);
  }
  return map;
}

const EVENTO_LABELS: Record<string, string> = {
  solicitacao_criada: "Solicitação criada",
  solicitacao_aceita: "Solicitação aceita",
  compra_registrada: "Compra registrada",
  envio_registrado: "Envio registrado",
  recebimento_confirmado: "Recebimento confirmado",
  avaliacao_registrada: "Avaliação registrada",
  solicitacao_cancelada: "Solicitação cancelada",
  conta_bloqueada: "Conta bloqueada",
  conta_desbloqueada: "Conta desbloqueada",
  acao_administrativa: "Ação administrativa",
};

export function labelEventoAuditoria(evento: string): string {
  return EVENTO_LABELS[evento] ?? evento;
}

export const EVENTOS_AUDITORIA = Object.keys(EVENTO_LABELS);

/** Export CSV simples de solicitações (Bloco 4). */
export function exportSolicitacoesCsv(
  solicitacoes: Solicitacao[],
  participantes: Map<string, ParticipanteResumo>
): void {
  assertFullExportAllowed(readPrivacySettings());
  const headers = [
    "id",
    "livro_titulo",
    "status",
    "consumidor_nome",
    "consumidor_email",
    "doador_nome",
    "doador_email",
    "created_at",
    "data_aceite",
    "data_compra",
    "data_envio",
    "data_entrega",
    "meio_envio",
    "codigo_rastreio",
  ];

  const escape = (v: string | null | undefined) => {
    const s = v ?? "";
    return `"${s.replace(/"/g, '""')}"`;
  };

  const rows = solicitacoes.map((s) => {
    const consumidor = participantes.get(s.consumidor_id);
    const doador = s.doador_id ? participantes.get(s.doador_id) : null;
    return [
      s.id,
      s.livro_titulo,
      s.status,
      consumidor?.nome_completo ?? "",
      consumidor?.email ?? "",
      doador?.nome_completo ?? "",
      doador?.email ?? "",
      s.created_at,
      s.data_aceite ?? "",
      s.data_compra ?? "",
      s.data_envio ?? "",
      s.data_entrega ?? "",
      s.meio_envio ?? "",
      s.codigo_rastreio ?? "",
    ]
      .map(escape)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `minde-solicitacoes-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
