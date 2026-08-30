import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DonorRequestCard } from "@/components/DonorRequestCard";
import { AdminUsersPanel } from "@/components/AdminUsersPanel";
import { AdminAuditPanel } from "@/components/AdminAuditPanel";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { fetchAdminStats, type AdminStats } from "@/services/profiles";
import { exportSolicitacoesCsv, fetchParticipantes } from "@/services/admin";
import { calcularTimeline } from "@/lib/solicitacao-timeline";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";
import { Shield, BarChart3, AlertCircle, Download, Search } from "lucide-react";
import { ListRowsSkeleton, StatsRowSkeleton } from "@/components/common/skeletons";

type Solicitacao = Tables<"solicitacoes">;

const STATUS_LABELS: Record<string, string> = {
  pendente: "Pendentes",
  aceita: "Aceitas",
  comprada: "Compradas",
  enviada: "Enviadas",
  entregue: "Entregues",
  cancelada: "Canceladas",
};

const STATUS_OPTIONS = ["todos", ...Object.keys(STATUS_LABELS)];

const Admin = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, isComplete, loading: profileLoading } = useProfile(user?.id);
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [participantes, setParticipantes] = useState(
    new Map<string, { user_id: string; nome_completo: string | null; email: string }>()
  );
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [buscaTitulo, setBuscaTitulo] = useState("");
  const [buscaInput, setBuscaInput] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [statsData, { data: solData, error }] = await Promise.all([
        fetchAdminStats(),
        supabase.from("solicitacoes").select("*").order("created_at", { ascending: false }),
      ]);
      if (error) throw error;
      const sols = solData ?? [];
      setStats(statsData);
      setSolicitacoes(sols);

      const ids = sols.flatMap((s) => [s.consumidor_id, s.doador_id].filter(Boolean) as string[]);
      const perfis = await fetchParticipantes(ids);
      setParticipantes(perfis);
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

  const filtradas = useMemo(() => {
    return solicitacoes.filter((s) => {
      if (filtroStatus !== "todos" && s.status !== filtroStatus) return false;
      if (buscaTitulo && !s.livro_titulo.toLowerCase().includes(buscaTitulo.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [solicitacoes, filtroStatus, buscaTitulo]);

  const ativas = useMemo(
    () => filtradas.filter((s) => !["cancelada", "entregue"].includes(s.status)),
    [filtradas]
  );

  const handleBusca = (e: React.FormEvent) => {
    e.preventDefault();
    setBuscaTitulo(buscaInput.trim());
  };

  const renderCards = (lista: Solicitacao[]) => {
    if (lista.length === 0) {
      return (
        <p className="text-muted-foreground col-span-2 text-center py-8">
          Nenhuma solicitação encontrada com os filtros atuais.
        </p>
      );
    }
    return lista.map((s) => (
      <DonorRequestCard
        key={s.id}
        solicitacao={s}
        onUpdate={loadData}
        showActions={true}
        isAdmin={true}
        canAccept={isComplete}
        adminMeta={{
          consumidor: participantes.get(s.consumidor_id),
          doador: s.doador_id ? participantes.get(s.doador_id) : null,
          timeline: calcularTimeline(s),
        }}
      />
    ));
  };

  const isLoading = authLoading || profileLoading || loading;

  // Sem sessão ou sem privilégio: nada da tela administrativa deve aparecer,
  // nem como esqueleto.
  if (!isLoading && (!user || !isAdmin)) return null;

  if (isLoading) {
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
            <StatsRowSkeleton className="mb-8" />
            <ListRowsSkeleton count={4} />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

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

          <Tabs defaultValue="solicitacoes">
            <TabsList className="mb-6 flex flex-wrap h-auto gap-1">
              <TabsTrigger value="solicitacoes">
                Solicitações ({filtradas.length})
              </TabsTrigger>
              <TabsTrigger value="usuarios">Usuários</TabsTrigger>
              <TabsTrigger value="auditoria">Auditoria</TabsTrigger>
            </TabsList>

            <TabsContent value="solicitacoes" className="space-y-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="space-y-1 min-w-[160px]">
                  <Label htmlFor="filtro-status">Status</Label>
                  <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                    <SelectTrigger id="filtro-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st === "todos" ? "Todos" : (STATUS_LABELS[st] ?? st)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <form role="search" onSubmit={handleBusca} className="flex gap-2 flex-1 max-w-md">
                  <label htmlFor="busca-titulo" className="sr-only">
                    Buscar por título do livro
                  </label>
                  <Input
                    id="busca-titulo"
                    type="search"
                    placeholder="Buscar por título do livro..."
                    value={buscaInput}
                    onChange={(e) => setBuscaInput(e.target.value)}
                  />
                  <Button type="submit" variant="secondary" size="icon" aria-label="Buscar">
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportSolicitacoesCsv(filtradas, participantes)}
                  disabled={filtradas.length === 0}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Exportar CSV
                </Button>
              </div>

              <Tabs defaultValue="todas">
                <TabsList>
                  <TabsTrigger value="todas">Todas ({filtradas.length})</TabsTrigger>
                  <TabsTrigger value="ativas">Ativas ({ativas.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="todas" className="grid md:grid-cols-2 gap-4 mt-4">
                  {renderCards(filtradas)}
                </TabsContent>
                <TabsContent value="ativas" className="grid md:grid-cols-2 gap-4 mt-4">
                  {renderCards(ativas)}
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="usuarios">
              <AdminUsersPanel />
            </TabsContent>

            <TabsContent value="auditoria">
              <AdminAuditPanel />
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
