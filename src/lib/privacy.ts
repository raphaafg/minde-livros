export const PRIVACY_STORAGE_KEY = "minde-admin-privacy";
export interface PrivacySettings {
  enabled: boolean;
  hideNames: boolean;
  hideFreeText: boolean;
}
export const defaultPrivacy: PrivacySettings = { enabled: false, hideNames: true, hideFreeText: true };
export type ProtectedKind = "email" | "phone" | "address" | "tracking" | "name" | "text" | "identifier";
export function shouldProtect(kind: ProtectedKind, settings: PrivacySettings): boolean {
  return settings.enabled && (kind === "name" ? settings.hideNames : kind === "text" ? settings.hideFreeText : true);
}
export function phoneEdges(value: string): { ddd: string; last: string } {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  return digits.length >= 10 ? { ddd: digits.slice(0, 2), last: digits.slice(-2) } : { ddd: "", last: "" };
}
export function readPrivacySettings(): PrivacySettings {
  try {
    const stored = JSON.parse(sessionStorage.getItem(PRIVACY_STORAGE_KEY) || "null");
    if (!stored || typeof stored.enabled !== "boolean") return { ...defaultPrivacy };
    return { enabled: stored.enabled, hideNames: stored.hideNames !== false, hideFreeText: stored.hideFreeText !== false };
  } catch { return { ...defaultPrivacy }; }
}
export function assertFullExportAllowed(settings: PrivacySettings): void {
  if (settings.enabled) throw new Error("Desative o modo privacidade para exportar o CSV completo.");
}