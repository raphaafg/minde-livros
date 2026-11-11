import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { DadosEntrega } from "@/types/solicitacao";

export type Solicitacao = Tables<"solicitacoes">;

export async function aceitarSolicitacao(id: string) {
  return supabase.rpc("aceitar_solicitacao", { p_solicitacao_id: id });
}

export async function cancelarSolicitacao(id: string, motivo?: string | null) {
  return supabase.rpc("cancelar_solicitacao", {
    p_solicitacao_id: id,
    p_motivo: motivo ?? null,
  });
}

export async function registrarCompra(id: string) {
  return supabase.rpc("registrar_compra", { p_solicitacao_id: id });
}

export async function registrarEnvio(
  id: string,
  meioEnvio: string,
  codigoRastreio: string | null,
  observacaoEnvio: string | null
) {
  return supabase.rpc("registrar_envio", {
    p_solicitacao_id: id,
    p_meio_envio: meioEnvio,
    p_codigo_rastreio: codigoRastreio,
    p_observacao_envio: observacaoEnvio,
  });
}

export async function confirmarRecebimento(id: string) {
  return supabase.rpc("confirmar_recebimento", { p_solicitacao_id: id });
}

export async function registrarAvaliacao(
  id: string,
  nota: number,
  comentario?: string | null
) {
  return supabase.rpc("registrar_avaliacao", {
    p_solicitacao_id: id,
    p_nota: nota,
    p_comentario: comentario ?? null,
  });
}

export async function obterDadosEntrega(id: string): Promise<DadosEntrega | null> {
  const { data, error } = await supabase.rpc("obter_dados_entrega", {
    p_solicitacao_id: id,
  });

  if (error) throw error;
  return data as unknown as DadosEntrega | null;
}

/** RN06: consumidor pode cancelar aceita após 15 dias sem movimentação */
export function podeCancelarRn06(solicitacao: Solicitacao): boolean {
  if (solicitacao.status !== "aceita") return false;
  const limite = new Date(solicitacao.updated_at);
  limite.setDate(limite.getDate() + 15);
  return new Date() >= limite;
}

/** RF09: comentário obrigatório após 30 dias da entrega */
export function comentarioAvaliacaoObrigatorio(dataEntrega: string | null): boolean {
  if (!dataEntrega) return false;
  const limite = new Date(dataEntrega);
  limite.setDate(limite.getDate() + 30);
  return new Date() >= limite;
}
