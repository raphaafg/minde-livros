import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Volta ao topo em cada troca de rota.
 *
 * Sem isso, ir da Home rolada para outra página abre no meio do conteúdo.
 * `auto` (não `smooth`) para não competir com `prefers-reduced-motion`.
 */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}
