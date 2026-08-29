import type { Solicitacao } from "@/services/solicitacoes";

export interface FaseTimeline {
  fase: string;
  dias: number;
  emAndamento: boolean;
}

function diffDays(from: string, to: Date): number {
  const ms = to.getTime() - new Date(from).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

function fimFase(inicio: string | null, fim: string | null, now: Date): number | null {
  if (!inicio) return null;
  return diffDays(inicio, fim ? new Date(fim) : now);
}

/** Calcula dias por fase para exibição no painel admin (RF10-A). */
export function calcularTimeline(s: Solicitacao): FaseTimeline[] {
  const now = new Date();
  const fases: FaseTimeline[] = [];

  const fimPendente =
    s.data_aceite ??
    (s.status === "pendente" ? null : s.status === "cancelada" && !s.doador_id ? s.updated_at : null);

  const diasPendente = fimFase(s.created_at, fimPendente, now);
  if (diasPendente !== null) {
    fases.push({
      fase: "Pendente",
      dias: diasPendente,
      emAndamento: s.status === "pendente",
    });
  }

  if (s.data_aceite) {
    const fimAceita = s.data_compra ?? (s.status === "aceita" ? null : s.updated_at);
    const diasAceita = fimFase(s.data_aceite, fimAceita, now);
    if (diasAceita !== null) {
      fases.push({
        fase: "Aceita",
        dias: diasAceita,
        emAndamento: s.status === "aceita",
      });
    }
  }

  if (s.data_compra) {
    const fimComprada = s.data_envio ?? (s.status === "comprada" ? null : s.updated_at);
    const diasComprada = fimFase(s.data_compra, fimComprada, now);
    if (diasComprada !== null) {
      fases.push({
        fase: "Comprada",
        dias: diasComprada,
        emAndamento: s.status === "comprada",
      });
    }
  }

  if (s.data_envio) {
    const fimEnviada = s.data_entrega ?? (s.status === "enviada" ? null : s.updated_at);
    const diasEnviada = fimFase(s.data_envio, fimEnviada, now);
    if (diasEnviada !== null) {
      fases.push({
        fase: "Enviada",
        dias: diasEnviada,
        emAndamento: s.status === "enviada",
      });
    }
  }

  if (s.data_entrega) {
    fases.push({
      fase: "Ciclo total",
      dias: diffDays(s.created_at, new Date(s.data_entrega)),
      emAndamento: false,
    });
  }

  return fases;
}
