import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface ViaCepResult {
  cep: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  complemento?: string;
}

async function extractError(fnError: unknown, data: unknown): Promise<string> {
  if (data && typeof data === "object" && "error" in data) {
    const message = (data as { error?: unknown }).error;
    if (typeof message === "string" && message.trim()) return message;
  }

  if (fnError instanceof FunctionsHttpError) {
    try {
      const body = await fnError.context.json();
      if (body && typeof body === "object" && "error" in body) {
        const message = (body as { error?: unknown }).error;
        if (typeof message === "string" && message.trim()) return message;
      }
    } catch {
      // ignore
    }
  }

  if (fnError instanceof Error && fnError.message.trim()) return fnError.message;
  return "Erro ao consultar CEP";
}

export async function lookupCep(cep: string): Promise<ViaCepResult> {
  const { data, error: fnError } = await supabase.functions.invoke("lookup-cep", {
    body: { cep },
  });

  if (fnError) {
    throw new Error(await extractError(fnError, data));
  }

  if (data && typeof data === "object" && "error" in data && data.error) {
    throw new Error(String(data.error));
  }

  return data as ViaCepResult;
}
