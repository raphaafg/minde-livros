import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, Clock, Package, CheckCircle } from "lucide-react";
import { StatCard } from "@/components/common/StatCard";
import { statsGridClassName } from "@/lib/card-styles";

interface ConsumerStats {
  total: number;
  pendentes: number;
  emAndamento: number;
  entregues: number;
}

export function ConsumerDashboard({ userId }: { userId: string }) {
  const [stats, setStats] = useState<ConsumerStats>({
    total: 0,
    pendentes: 0,
    emAndamento: 0,
    entregues: 0,
  });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function fetchStats() {
      try {
        const { data, error } = await supabase
          .from("solicitacoes")
          .select("status")
          .eq("consumidor_id", userId);

        if (error) throw error;

        const rows = data ?? [];
        setStats({
          total: rows.length,
          pendentes: rows.filter((r) => r.status === "pendente").length,
          emAndamento: rows.filter((r) =>
            ["aceita", "comprada", "enviada"].includes(r.status)
          ).length,
          entregues: rows.filter((r) => r.status === "entregue").length,
        });
      } catch {
        // O resumo é secundário: a lista de solicitações abaixo é a informação
        // principal e tem tratamento próprio de erro. Mostrar "—" evita exibir
        // zeros falsos e evita um segundo alerta para a mesma falha de rede.
        setFailed(true);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [userId]);

  const cards = [
    { label: "Total", value: stats.total, icon: BookOpen, tone: "primary" },
    { label: "Pendentes", value: stats.pendentes, icon: Clock, tone: "warning" },
    { label: "Em andamento", value: stats.emAndamento, icon: Package, tone: "secondary" },
    { label: "Entregues", value: stats.entregues, icon: CheckCircle, tone: "success" },
  ] as const;

  return (
    <div className={statsGridClassName}>
      {cards.map((stat) => (
        <StatCard
          key={stat.label}
          label={stat.label}
          value={failed ? "—" : stat.value}
          icon={stat.icon}
          tone={stat.tone}
          isLoading={loading}
        />
      ))}
    </div>
  );
}
