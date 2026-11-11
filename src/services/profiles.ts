import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables } from "@/integrations/supabase/types";
import type { Endereco } from "@/types/perfil";
import { normalizeCep } from "@/types/perfil";

export type Profile = Tables<"profiles">;

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateProfile(
  userId: string,
  payload: {
    nome_completo: string;
    telefone: string;
    endereco: Endereco;
  },
  options?: { enderecoValidadoViaCep?: boolean }
): Promise<Profile> {
  const endereco: Endereco = {
    ...payload.endereco,
    cep: normalizeCep(payload.endereco.cep),
    estado: payload.endereco.estado.toUpperCase(),
    complemento: payload.endereco.complemento?.trim() || undefined,
  };

  if (options?.enderecoValidadoViaCep) {
    endereco.fonte = "viacep";
    endereco.validado_em = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      nome_completo: payload.nome_completo.trim(),
      telefone: payload.telefone.trim(),
      endereco: endereco as unknown as Json,
    })
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export interface AdminStats {
  solicitacoes_por_status: Record<string, number>;
  total_solicitacoes: number;
  total_consumidores: number;
  total_doadores: number;
  entregues_mes: number;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const { data, error } = await supabase.rpc("obter_estatisticas_admin");
  if (error) throw error;
  return data as unknown as AdminStats;
}
