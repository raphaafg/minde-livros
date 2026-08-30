import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BookHeart, Package, CheckCircle, Clock } from "lucide-react";
import { StatCard } from "@/components/common/StatCard";
import { statsGridClassName } from "@/lib/card-styles";

interface DashboardStats {
  totalDoacoes: number;
  emAndamento: number;
  concluidas: number;
  pendentes: number;
}

export function DonorDashboard({ userId }: { userId: string }) {
  const [stats, setStats] = useState<DashboardStats>({
    totalDoacoes: 0,
    emAndamento: 0,
    concluidas: 0,
    pendentes: 0
  });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function fetchStats() {
      try {
        // Só os campos usados na contagem: `select('*')` trazia endereço e
        // dados pessoais do consumidor sem necessidade.
        const { data: doacoes, error: doacoesError } = await supabase
          .from('solicitacoes')
          .select('status')
          .eq('doador_id', userId);

        if (doacoesError) throw doacoesError;

        // Solicitações pendentes disponíveis
        const { count: pendentesCount, error: pendentesError } = await supabase
          .from('solicitacoes')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pendente');

        if (pendentesError) throw pendentesError;

        const minhasDoacoes = doacoes || [];
        const emAndamento = minhasDoacoes.filter(d => 
          ['aceita', 'comprada', 'enviada'].includes(d.status)
        ).length;
        const concluidas = minhasDoacoes.filter(d => 
          d.status === 'entregue'
        ).length;

        setStats({
          totalDoacoes: minhasDoacoes.length,
          emAndamento,
          concluidas,
          pendentes: pendentesCount ?? 0
        });
      } catch {
        // Resumo secundário: "—" em vez de zeros falsos. A falha real aparece
        // na lista de solicitações logo abaixo, que tem retry próprio.
        setFailed(true);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [userId]);

  const statCards = [
    { label: "Total de doações", value: stats.totalDoacoes, icon: BookHeart, tone: "primary" },
    { label: "Em andamento", value: stats.emAndamento, icon: Package, tone: "secondary" },
    { label: "Concluídas", value: stats.concluidas, icon: CheckCircle, tone: "success" },
    { label: "Disponíveis", value: stats.pendentes, icon: Clock, tone: "neutral" },
  ] as const;

  // Sem ramo de loading separado: `StatCard` troca só o número por um skeleton
  // do mesmo tamanho, então os rótulos aparecem de imediato e a grade nunca
  // muda de altura.
  return (
    <div className={statsGridClassName}>
      {statCards.map((stat) => (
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
