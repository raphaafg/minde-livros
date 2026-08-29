/**
 * Validação de código de rastreio no cliente (espelha validar_codigo_rastreio no banco).
 * UPU S10 (Correios): AA123456789BR com dígito verificador.
 * Fallback: 8–32 caracteres alfanuméricos, ao menos 1 dígito.
 */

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

export function validateTrackingCode(raw: string): { valid: true; normalized: string } | { valid: false; message: string } {
  const cleaned = normalizeTrackingCode(raw);

  if (!cleaned) {
    return { valid: false, message: "Informe o código de rastreio" };
  }

  if (cleaned.length > 32) {
    return { valid: false, message: "Código de rastreio muito longo (máximo 32 caracteres)" };
  }

  if (S10_PATTERN.test(cleaned)) {
    if (!validateS10CheckDigit(cleaned)) {
      return { valid: false, message: "Código de rastreio inválido: dígito verificador incorreto" };
    }
    return { valid: true, normalized: cleaned };
  }

  if (cleaned.length < 8) {
    return { valid: false, message: "Código de rastreio muito curto (mínimo 8 caracteres)" };
  }

  if (!/^[A-Z0-9]+$/.test(cleaned)) {
    return { valid: false, message: "Código de rastreio contém caracteres inválidos" };
  }

  if (!/\d/.test(cleaned)) {
    return { valid: false, message: "Código de rastreio deve conter ao menos um número" };
  }

  return { valid: true, normalized: cleaned };
}
