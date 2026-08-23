/**
 * Extrai uma mensagem exibível ao usuário a partir de um erro desconhecido.
 *
 * Erros do Supabase são objetos `PostgrestError`, não instâncias de `Error`, por
 * isso a verificação estrutural. As funções de domínio do banco levantam
 * exceções com mensagens já escritas para o usuário final; qualquer outra falha
 * cai no texto de fallback para não expor detalhe técnico na interface.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim().length > 0) {
      return message;
    }
  }
  return fallback;
}
