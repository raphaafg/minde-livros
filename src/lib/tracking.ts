/**
 * Validação de envio — espelha validar_codigo_rastreio / registrar_envio (Fase 4).
 */

export const MEIO_ENVIO = ["correios", "transportadora", "entrega_direta"] as const;
export type MeioEnvio = (typeof MEIO_ENVIO)[number];

export const MEIO_ENVIO_LABELS: Record<MeioEnvio, string> = {
  correios: "Correios",
  transportadora: "Transportadora privada",
  entrega_direta: "Entrega direta / presencial",
};

const S10_PATTERN = /^[A-Z]{2}\d{9}[A-Z]{2}$/;
const WEIGHTS = [8, 6, 4, 2, 3, 5, 9, 7];

function validateS10CheckDigit(code: string): boolean {
  const serial = code.slice(2, 10);
  const claimed = Number(code[10]);
  const sum = serial.split("").reduce((acc, digit, i) => acc + Number(digit) * WEIGHTS[i], 0);
  const remainder = sum % 11;
  const expected = remainder === 1 ? 0 : remainder === 0 ? 5 : 11 - remainder;
  return expected === claimed;
}

export function normalizeTrackingCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\s-]/g, "");
}

export function validateEnvio(
  meioEnvio: MeioEnvio,
  codigoRaw: string,
  observacaoRaw: string
): { valid: boolean; codigo?: string | null; observacao?: string | null; message?: string } {
  const observacao = observacaoRaw.trim() || null;

  if (meioEnvio === "entrega_direta") {
    if (!observacao || observacao.length < 10) {
      return {
        valid: false,
        message: "Descreva como a entrega será feita (mínimo 10 caracteres)",
      };
    }
    return { valid: true, codigo: null, observacao };
  }

  const cleaned = normalizeTrackingCode(codigoRaw);
  if (!cleaned) {
    return { valid: false, message: "Informe o código de rastreio" };
  }

  if (meioEnvio === "correios") {
    if (!S10_PATTERN.test(cleaned)) {
      return { valid: false, message: "Código dos Correios inválido: use o formato AA123456789BR" };
    }
    if (!validateS10CheckDigit(cleaned)) {
      return { valid: false, message: "Código de rastreio inválido: dígito verificador incorreto" };
    }
    return { valid: true, codigo: cleaned, observacao };
  }

  // transportadora
  if (cleaned.length < 4) {
    return { valid: false, message: "Código de rastreio muito curto (mínimo 4 caracteres)" };
  }
  if (cleaned.length > 64) {
    return { valid: false, message: "Código de rastreio muito longo (máximo 64 caracteres)" };
  }
  if (!/^[A-Z0-9]+$/.test(cleaned)) {
    return { valid: false, message: "Código de rastreio contém caracteres inválidos" };
  }
  if (!/\d/.test(cleaned)) {
    return { valid: false, message: "Código de rastreio deve conter ao menos um número" };
  }

  return { valid: true, codigo: cleaned, observacao };
}

/** @deprecated Use validateEnvio */
export function validateTrackingCode(raw: string): { valid: true; normalized: string } | { valid: false; message: string } {
  const result = validateEnvio("transportadora", raw, "");
  if (!result.valid) return { valid: false, message: result.message ?? "Código inválido" };
  return { valid: true, normalized: result.codigo! };
}

export function trackingLink(meioEnvio: MeioEnvio | null | undefined, codigo: string | null): string | null {
  if (!codigo || meioEnvio !== "correios") return null;
  return `https://rastreamento.correios.com.br/app/index.php?objeto=${codigo}`;
}
