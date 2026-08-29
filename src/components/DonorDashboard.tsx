import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { BookHeart, Package, CheckCircle, Clock } from "lucide-react";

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

  useEffect(() => {
    async function fetchStats() {
      try {
        // Solicitações que o doador aceitou
        const { data: doacoes } = await supabase
          .from('solicitacoes')
          .select('*')
          .eq('doador_id', userId);

        // Solicitações pendentes disponíveis
        const { count: pendentesCount } = await supabase
          .from('solicitacoes')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pendente');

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
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [userId]);

  const statCards = [
    {
      title: "Total de Doações",
      value: stats.totalDoacoes,
      icon: BookHeart,
      color: "text-primary"
    },
    {
      title: "Em Andamento",
      value: stats.emAndamento,
      icon: Package,
      color: "text-secondary"
    },
    {
      title: "Concluídas",
      value: stats.concluidas,
      icon: CheckCircle,
      color: "text-highlight"
    },
    {
      title: "Disponíveis",
      value: stats.pendentes,
      icon: Clock,
      color: "text-muted-foreground"
    }
  ];

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat, index) => {
        const IconComponent = stat.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <IconComponent className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
