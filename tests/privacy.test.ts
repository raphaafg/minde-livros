import { describe, expect, test } from "bun:test";
import { assertFullExportAllowed, defaultPrivacy, phoneEdges, readPrivacySettings, shouldProtect, PRIVACY_STORAGE_KEY } from "../src/lib/privacy";
import { redactAudit } from "../src/lib/privacy-audit";

const enabled = { ...defaultPrivacy, enabled: true };
describe("Regras de privacidade administrativa", () => {
  test("e-mail sempre oculto, mesmo com opções desmarcadas", () => {
    expect(shouldProtect("email", { enabled: true, hideNames: false, hideFreeText: false })).toBe(true);
  });
  test("telefone mostra somente DDD e os dois últimos dígitos", () => {
    expect(phoneEdges("(21) 99999-9960")).toEqual({ ddd: "21", last: "60" });
    expect(phoneEdges("+55 (21) 99999-9960")).toEqual({ ddd: "21", last: "60" });
  });
  test("endereço de auditoria preserva apenas cidade e estado", () => {
    const result = redactAudit({ logradouro: "Rua Particular", numero: "123", bairro: "Bairro Particular", cep: "12345678", cidade: "Rio de Janeiro", estado: "RJ" }, enabled, "endereco");
    expect(result).toMatchObject({ cidade: "Rio de Janeiro", estado: "RJ" });
    for (const original of ["Rua Particular", "123", "Bairro Particular", "12345678"]) expect(JSON.stringify(result)).not.toContain(original);
  });
  test("rastreio não pode ser revelado pelas opções de nomes/textos", () => {
    expect(shouldProtect("tracking", { enabled: true, hideNames: false, hideFreeText: false })).toBe(true);
    expect(redactAudit({ codigo_rastreio: "AA123456789BR" }, enabled)).not.toEqual({ codigo_rastreio: "AA123456789BR" });
  });
  test("nomes são protegidos por padrão e podem ser liberados", () => {
    expect(shouldProtect("name", enabled)).toBe(true);
    expect(shouldProtect("name", { ...enabled, hideNames: false })).toBe(false);
  });
  test("justificativas/comentários são protegidos por padrão", () => {
    expect(shouldProtect("text", enabled)).toBe(true);
    expect(redactAudit({ justificativa: "Minha família precisa", comentario: "Ligue para mim" }, enabled)).toEqual({ justificativa: "[Dado ocultado pelo modo privacidade]", comentario: "[Dado ocultado pelo modo privacidade]" });
  });
  test("livro, métricas, status, datas, envio e nota permanecem visíveis", () => {
    const publicData = { livro_titulo: "Dom Casmurro", livro_autor: "Machado de Assis", total: 12, status: "enviada", data_envio: "2026-11-25", meio_envio: "correios", nota: 5 };
    expect(redactAudit(publicData, enabled)).toEqual(publicData);
  });
  test("payloads aninhados não expõem e-mails ao liberar textos", () => {
    const result = redactAudit({ detalhes: [{ email: "pessoa@example.com", codigo_rastreio: "AA123456789BR", nome: "Pessoa Particular" }] }, { ...enabled, hideFreeText: false });
    for (const original of ["pessoa@example.com", "AA123456789BR", "Pessoa Particular"]) expect(JSON.stringify(result)).not.toContain(original);
  });
  test("CSV completo é impedido durante o modo ativo", () => {
    expect(() => assertFullExportAllowed(enabled)).toThrow("Desative o modo privacidade");
    expect(() => assertFullExportAllowed(defaultPrivacy)).not.toThrow();
  });
  test("estado de sessão é restaurado sem dados pessoais", () => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: { getItem: (key: string) => key === PRIVACY_STORAGE_KEY ? JSON.stringify(enabled) : null } });
    try { expect(readPrivacySettings()).toEqual(enabled); }
    finally {
      if (previous) Object.defineProperty(globalThis, "sessionStorage", previous);
      else Reflect.deleteProperty(globalThis, "sessionStorage");
    }
  });
});