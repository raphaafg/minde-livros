import { phoneEdges, shouldProtect, type PrivacySettings, type ProtectedKind } from "./privacy";
import { parseEndereco } from "../types/perfil";

const hidden = "[Dado ocultado pelo modo privacidade]";
const publicKey = /^(status|status_anterior|status_novo|de|para|fase|etapa|meio_envio|nota|avaliacao_consumidor|avaliacao_doador|created_at|updated_at|data_.*|.*_em|livro_titulo|livro_autor|livro_isbn|cidade|estado|uf|dias|total|quantidade)$/i;

/** Unstructured audit payloads are protected too, including nested arrays/objects. */
export function redactAudit(value: unknown, settings: PrivacySettings, key = ""): unknown {
  if (!settings.enabled || value == null) return value;
  if (/endereco|address/i.test(key)) {
    const address = parseEndereco(value);
    return address ? { logradouro: hidden, numero: hidden, complemento: hidden, bairro: hidden, cep: hidden, cidade: address.cidade, estado: address.estado } : hidden;
  }
  let kind: ProtectedKind | null = null;
  if (/email/i.test(key)) kind = "email";
  else if (/telefone|phone|celular/i.test(key)) kind = "phone";
  else if (/rastreio|tracking|cep|cpf|logradouro|bairro|complemento|^numero$|(^|_)id$|url|link/i.test(key)) kind = "identifier";
  else if (/nome|name/i.test(key)) kind = "name";
  if (kind && shouldProtect(kind, settings)) {
    if (kind === "phone" && typeof value === "string") {
      const { ddd, last } = phoneEdges(value);
      return ddd ? `(${ddd}) █████-██${last}` : hidden;
    }
    return hidden;
  }
  if (Array.isArray(value)) return value.map(item => redactAudit(item, settings, key));
  if (typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactAudit(v, settings, k)]));
  if (typeof value === "string") {
    if (publicKey.test(key)) return value;
    if (/\S+@\S+\.\S+|(?:https?:\/\/|mailto:|tel:)/i.test(value)) return hidden;
    return settings.hideFreeText && !kind ? hidden : value;
  }
  return value;
}