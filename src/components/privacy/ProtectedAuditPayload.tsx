import { Fragment } from "react";
import { ProtectedField } from "./ProtectedField";
import type { ProtectedKind } from "@/lib/privacy";

function fieldKind(key: string, value: unknown): ProtectedKind | null {
  if (/email/i.test(key)) return "email";
  if (/telefone|phone|celular/i.test(key)) return "phone";
  if (/rastreio|tracking/i.test(key)) return "tracking";
  if (/endereco|address/i.test(key) && typeof value !== "object") return "address";
  if (/cep|cpf|logradouro|bairro|complemento|^numero$|(^|_)id$|url|link/i.test(key)) return "identifier";
  if (/nome|name/i.test(key)) return "name";
  if (typeof value === "string" && /\S+@\S+\.\S+|(?:https?:\/\/|mailto:|tel:)/i.test(value)) return "email";
  if (/^(status|status_anterior|status_novo|de|para|fase|etapa|meio_envio|nota|avaliacao_consumidor|avaliacao_doador|created_at|updated_at|data_.*|.*_em|livro_titulo|livro_autor|livro_isbn|cidade|estado|uf|dias|total|quantidade)$/i.test(key)) return null;
  return typeof value === "string" ? "text" : null;
}

/** Preserve structured audit facts while masking each sensitive primitive. */
export function ProtectedAuditPayload({ value, field = "", depth = 0 }: { value: unknown; field?: string; depth?: number }) {
  const kind = fieldKind(field, value);
  if (value != null && typeof value === "object") {
    const isArray = Array.isArray(value);
    const entries = Object.entries(value);
    return <>{isArray ? "[" : "{"}{entries.length > 0 && "\n"}{entries.map(([key, child], index) => <Fragment key={key}>
      {"  ".repeat(depth + 1)}{!isArray && `${JSON.stringify(key)}: `}
      <ProtectedAuditPayload value={child} field={isArray ? field : key} depth={depth + 1} />
      {index < entries.length - 1 ? ",\n" : "\n"}
    </Fragment>)}{"  ".repeat(depth)}{isArray ? "]" : "}"}</>;
  }
  if (kind && value != null) return <>"<ProtectedField value={String(value)} kind={kind} />"</>;
  return <>{JSON.stringify(value) ?? "null"}</>;
}