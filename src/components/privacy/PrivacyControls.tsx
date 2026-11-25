import { EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { usePrivacy } from "@/hooks/usePrivacy";

export function PrivacyControls() {
  const privacy = usePrivacy();
  return <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3">
    <Button variant={privacy.enabled ? "secondary" : "outline"} onClick={privacy.toggle} aria-pressed={privacy.enabled}>
      <EyeOff aria-hidden="true" /> Modo privacidade
    </Button>
    {privacy.enabled && <>
      <div className="flex items-center gap-2">
        <Checkbox id="privacy-names" checked={privacy.hideNames} onCheckedChange={v => privacy.setHideNames(v === true)} />
        <Label htmlFor="privacy-names">Ocultar também os nomes</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="privacy-text" checked={privacy.hideFreeText} onCheckedChange={v => privacy.setHideFreeText(v === true)} />
        <Label htmlFor="privacy-text">Ocultar justificativas e comentários</Label>
      </div>
    </>}
  </div>;
}