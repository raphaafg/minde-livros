export interface Endereco {
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export const ESTADOS_BR = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export function normalizeCep(cep: string): string {
  return cep.replace(/\D/g, "");
}

export function formatCep(cep: string): string {
  const digits = normalizeCep(cep);
  if (digits.length !== 8) return cep;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function parseEndereco(raw: unknown): Endereco | null {
  if (!raw || typeof raw !== "object") return null;
  const e = raw as Record<string, unknown>;
  return {
    logradouro: String(e.logradouro ?? ""),
    numero: String(e.numero ?? ""),
    complemento: e.complemento ? String(e.complemento) : undefined,
    bairro: String(e.bairro ?? ""),
    cidade: String(e.cidade ?? ""),
    estado: String(e.estado ?? "").toUpperCase(),
    cep: normalizeCep(String(e.cep ?? "")),
  };
}

export function isPerfilCompleto(profile: {
  nome_completo: string | null;
  telefone: string | null;
  endereco: unknown;
}): boolean {
  const endereco = parseEndereco(profile.endereco);
  if (!profile.nome_completo?.trim()) return false;
  if (!profile.telefone?.trim()) return false;
  if (!endereco) return false;

  return (
    !!endereco.logradouro.trim() &&
    !!endereco.numero.trim() &&
    !!endereco.bairro.trim() &&
    !!endereco.cidade.trim() &&
    !!endereco.estado.trim() &&
    endereco.cep.length === 8
  );
}

export function formatEndereco(endereco: Endereco | null): string {
  if (!endereco) return "Endereço não cadastrado";
  const parts = [
    endereco.logradouro,
    endereco.numero,
    endereco.complemento,
    endereco.bairro,
    endereco.cidade,
    endereco.estado,
    formatCep(endereco.cep),
  ].filter(Boolean);
  return parts.join(", ");
}
