import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DonorRequestCard } from "@/components/DonorRequestCard";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { fetchAdminStats, type AdminStats } from "@/services/profiles";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";
import { Shield, BarChart3, AlertCircle, Loader2 } from "lucide-react";

type Solicitacao = Tables<"solicitacoes">;

const STATUS_LABELS: Record<string, string> = {
  pendente: "Pendentes",
  aceita: "Aceitas",
  comprada: "Compradas",
  enviada: "Enviadas",
  entregue: "Entregues",
  cancelada: "Canceladas",
};

const Admin = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, isComplete, loading: profileLoading } = useProfile(user?.id);
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [statsData, { data: solData, error }] = await Promise.all([
        fetchAdminStats(),
        supabase.from("solicitacoes").select("*").order("created_at", { ascending: false }),
      ]);
      if (error) throw error;
      setStats(statsData);
      setSolicitacoes(solData ?? []);
    } catch (error) {
      toast({
        title: "Erro ao carregar admin",
        description: getErrorMessage(error, "Não foi possível carregar os dados."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    if (!profileLoading && user && !isAdmin) {
      navigate("/");
      return;
    }
    if (user && isAdmin) {
      loadData();
    }
  }, [user, authLoading, profileLoading, isAdmin, navigate, loadData]);

  if (authLoading || profileLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  const statCards = stats
    ? [
        { label: "Total solicitações", value: stats.total_solicitacoes },
        { label: "Consumidores", value: stats.total_consumidores },
        { label: "Doadores", value: stats.total_doadores },
        { label: "Entregues no mês", value: stats.entregues_mes },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-16 pb-12">
        <div className="container mx-auto px-4 max-w-6xl py-12">
          <div className="text-center mb-8">
            <Shield className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl font-bold">Administração</h1>
            <p className="text-muted-foreground mt-2">Visão global do MINDÊ LIVROS</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statCards.map((s) => (
              <Card key={s.label}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    {s.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{s.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          {stats && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-lg">Solicitações por status</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                {Object.entries(stats.solicitacoes_por_status).map(([status, count]) => (
                  <span
                    key={status}
                    className="inline-flex items-center rounded-full border px-3 py-1 text-sm"
                  >
                    {STATUS_LABELS[status] ?? status}: <strong className="ml-1">{count}</strong>
                  </span>
                ))}
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="todas">
            <TabsList className="mb-6">
              <TabsTrigger value="todas">Todas ({solicitacoes.length})</TabsTrigger>
              <TabsTrigger value="ativas">
                Ativas ({solicitacoes.filter((s) => !["cancelada", "entregue"].includes(s.status)).length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="todas" className="grid md:grid-cols-2 gap-4">
              {solicitacoes.length === 0 ? (
                <p className="text-muted-foreground col-span-2 text-center py-8">
                  Nenhuma solicitação no sistema.
                </p>
              ) : (
                solicitacoes.map((s) => (
                  <DonorRequestCard
                    key={s.id}
                    solicitacao={s}
                    onUpdate={loadData}
                    showActions={true}
                    isAdmin={true}
                    canAccept={isComplete}
                  />
                ))
              )}
            </TabsContent>
            <TabsContent value="ativas" className="grid md:grid-cols-2 gap-4">
              {solicitacoes
                .filter((s) => !["cancelada", "entregue"].includes(s.status))
                .map((s) => (
                  <DonorRequestCard
                    key={s.id}
                    solicitacao={s}
                    onUpdate={loadData}
                    showActions={true}
                    isAdmin={true}
                    canAccept={isComplete}
                  />
                ))}
            </TabsContent>
          </Tabs>

          {solicitacoes.length === 0 && (
            <div className="text-center py-8 text-muted-foreground flex flex-col items-center gap-2">
              <AlertCircle className="h-8 w-8" />
              Sem solicitações para gerenciar.
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Admin;
