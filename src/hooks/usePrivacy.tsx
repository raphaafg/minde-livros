import { createContext, useContext, useState, type ReactNode } from "react";
import { defaultPrivacy, PRIVACY_STORAGE_KEY, readPrivacySettings, type PrivacySettings } from "@/lib/privacy";

interface PrivacyContextValue extends PrivacySettings {
  toggle: () => void;
  setHideNames: (value: boolean) => void;
  setHideFreeText: (value: boolean) => void;
}
const PrivacyContext = createContext<PrivacyContextValue>({ ...defaultPrivacy, toggle: () => {}, setHideNames: () => {}, setHideFreeText: () => {} });

export function PrivacyProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PrivacySettings>(readPrivacySettings);
  const update = (transform: (current: PrivacySettings) => PrivacySettings) => {
    setSettings(current => {
      const next = transform(current);
      // Store only preferences, never the protected values.
      try { sessionStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(next)); } catch { /* Restricted storage: retain in-memory state. */ }
      return next;
    });
  };
  return <PrivacyContext.Provider value={{
    ...settings,
    toggle: () => update(current => current.enabled ? { ...current, enabled: false } : { enabled: true, hideNames: true, hideFreeText: true }),
    setHideNames: value => update(current => ({ ...current, hideNames: value })),
    setHideFreeText: value => update(current => ({ ...current, hideFreeText: value })),
  }}>{children}</PrivacyContext.Provider>;
}
export const usePrivacy = () => useContext(PrivacyContext);