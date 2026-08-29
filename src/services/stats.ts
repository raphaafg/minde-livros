import { supabase } from "@/integrations/supabase/client";

export interface EstatisticasPublicas {
  total_solicitacoes: number;
  total_entregues: number;
  total_consumidores: number;
  total_doadores: number;
}

/**
 * Contagens agregadas exibidas na Home.
 *
 * A RPC é acessível sem autenticação e devolve apenas números — nenhuma linha
 * ou dado pessoal atravessa a fronteira.
 */
export async function fetchEstatisticasPublicas(): Promise<EstatisticasPublicas> {
  const { data, error } = await supabase.rpc("obter_estatisticas_publicas");
  if (error) throw error;
  return data as unknown as EstatisticasPublicas;
}
