import { useLayoutEffect, useRef, useState } from "react";
import { usePrivacy } from "@/hooks/usePrivacy";
import { phoneEdges, shouldProtect, type ProtectedKind } from "@/lib/privacy";
import { formatCep, formatEndereco, parseEndereco } from "@/types/perfil";
import { cn } from "@/lib/utils";

/** Measure in canvas, never place the original string in hidden DOM or attributes. */
function OpaquePlaceholder({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [font, setFont] = useState("");
  useLayoutEffect(() => {
    if (ref.current) setFont(getComputedStyle(ref.current).font);
  }, []);
  const canvas = typeof document !== "undefined" ? document.createElement("canvas") : null;
  const context = canvas?.getContext("2d");
  if (context && font) context.font = font;
  return <span ref={ref} role="img" aria-label="Dado ocultado pelo modo privacidade" className="privacy-placeholder">
    <span aria-hidden="true">{value.split(/(\s+)/).map((word, index) => /^\s+$/.test(word)
      ? word
      : word && <span key={index} className="privacy-mask" style={{ width: context && font ? `${context.measureText(word).width}px` : `${word.length * 0.55}em` }} />)}</span>
  </span>;
}

export function ProtectedField({ value, kind = "text", className }: { value: string | null | undefined; kind?: ProtectedKind; className?: string }) {
  const settings = usePrivacy();
  const text = value ?? "";
  if (!shouldProtect(kind, settings) || !text) return <span className={className}>{text}</span>;
  if (kind === "phone") {
    const { ddd, last } = phoneEdges(text);
    return <span className={cn("inline", className)}>{ddd && `(${ddd}) `}<OpaquePlaceholder value="00000-00" />{last}</span>;
  }
  return <span className={className}><OpaquePlaceholder value={text} /></span>;
}

export function ProtectedAddress({ value }: { value: unknown }) {
  const address = parseEndereco(value);
  const settings = usePrivacy();
  if (!settings.enabled || !address) return <span>{formatEndereco(address)}</span>;
  // Keep every original segment in its original order and preserve its footprint.
  const segments = [address.logradouro, address.numero, address.complemento, address.bairro, address.cidade, address.estado, formatCep(address.cep)];
  return <span>{segments.map((segment, index) => !segment ? null : <span key={index}>
    {index > 0 && segments.slice(0, index).some(Boolean) && ", "}
    {index === 4 || index === 5 ? segment : <ProtectedField value={segment} kind="address" />}
  </span>)}</span>;
}

/** Keep the field's dimensions and label, but omit the actual input and its value. */
export function ProtectedInput({ value, kind = "text", multiline = false, children }: { value: string; kind?: ProtectedKind; multiline?: boolean; children: React.ReactNode }) {
  const settings = usePrivacy();
  if (!shouldProtect(kind, settings)) return <>{children}</>;
  return <div className={cn("w-full rounded-md border border-input px-3 py-2 text-sm", multiline ? "min-h-[80px]" : "min-h-10")}>
    <ProtectedField value={value} kind={kind} />
    {!value && <span className="privacy-mask w-32" role="img" aria-label="Dado ocultado pelo modo privacidade" />}
  </div>;
}