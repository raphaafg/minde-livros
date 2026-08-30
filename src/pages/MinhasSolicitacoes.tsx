import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ConsumerRequestCard } from "@/components/ConsumerRequestCard";
import { ConsumerDashboard } from "@/components/ConsumerDashboard";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { StaggerItem } from "@/components/common/Stagger";
import { RequestGridSkeleton, StatsRowSkeleton } from "@/components/common/skeletons";
import { BookOpen } from "lucide-react";
import type { Solicitacao } from "@/services/solicitacoes";

const MinhasSolicitacoes = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConsumidor, setIsConsumidor] = useState(false);

  /**
   * `silent` evita que uma atualização disparada por ação do usuário (aceitar,
   * confirmar recebimento) troque a lista inteira por esqueletos — o conteúdo
   * já está na tela e piscar seria um retrocesso de percepção.
   */
  const fetchSolicitacoes = async ({ silent = false }: { silent?: boolean } = {}) => {
    if (!user) return;

    if (!silent) setLoading(true);
    setError(null);

    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("tipo_usuario")
        .eq("user_id", user.id)
        .single();

      if (profileError) throw profileError;

      const podeAcessar = profile?.tipo_usuario === "consumidor";
      setIsConsumidor(podeAcessar);

      if (!podeAcessar) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("solicitacoes")
        .select("*")
        .eq("consumidor_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSolicitacoes(data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível carregar suas solicitações."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    if (user) {
      fetchSolicitacoes();
    }
  }, [user, authLoading, navigate]);

  if (!authLoading && !user) return null;

  const isLoading = authLoading || loading;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main id="conteudo">
        <PageHeader
          containerClassName="max-w-5xl"
          title="Minhas solicitações"
          description="Acompanhe o pedido do aceite até a entrega."
        />

        <section className="py-12 md:py-16">
          <div className="container mx-auto max-w-5xl">
            {isLoading ? (
              <>
                <StatsRowSkeleton className="mb-8" />
                <RequestGridSkeleton />
              </>
            ) : error ? (
              <ErrorState
                title="Não foi possível carregar suas solicitações"
                description={error}
                onRetry={() => fetchSolicitacoes()}
              />
            ) : !isConsumidor ? (
              <EmptyState
                title="Esta área é para quem solicitou um livro"
                description="Seu cadastro é de doador. Acompanhe as doações na área correspondente."
                action={
                  <Button variant="hero" onClick={() => navigate("/doar")}>
                    Ir para área do doador
                  </Button>
                }
              />
            ) : solicitacoes.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="Você ainda não solicitou nenhum livro"
                description="Busque o título que precisa e conte por que ele é importante para você. Um doador pode atender ao seu pedido."
                action={
                  <Button variant="hero" onClick={() => navigate("/solicitar")}>
                    Solicitar um livro
                  </Button>
                }
              />
            ) : (
              <>
                <ConsumerDashboard userId={user!.id} />
                <div className="grid gap-4 md:grid-cols-2">
                  {solicitacoes.map((solicitacao, index) => (
                    <StaggerItem key={solicitacao.id} index={index}>
                      <ConsumerRequestCard
                        solicitacao={solicitacao}
                        onUpdate={() => fetchSolicitacoes({ silent: true })}
                      />
                    </StaggerItem>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default MinhasSolicitacoes;
