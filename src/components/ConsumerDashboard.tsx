import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, Clock, Package, CheckCircle } from "lucide-react";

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

  useEffect(() => {
    async function fetchStats() {
      try {
        const { data } = await supabase
          .from("solicitacoes")
          .select("status")
          .eq("consumidor_id", userId);

        const rows = data ?? [];
        setStats({
          total: rows.length,
          pendentes: rows.filter((r) => r.status === "pendente").length,
          emAndamento: rows.filter((r) =>
            ["aceita", "comprada", "enviada"].includes(r.status)
          ).length,
          entregues: rows.filter((r) => r.status === "entregue").length,
        });
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [userId]);

  if (loading) {
    return <div className="text-center py-4 text-muted-foreground">Carregando resumo...</div>;
  }

  const cards = [
    { title: "Total", value: stats.total, icon: BookOpen, color: "text-primary" },
    { title: "Pendentes", value: stats.pendentes, icon: Clock, color: "text-yellow-600" },
    { title: "Em andamento", value: stats.emAndamento, icon: Package, color: "text-secondary" },
    { title: "Entregues", value: stats.entregues, icon: CheckCircle, color: "text-green-600" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {cards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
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
