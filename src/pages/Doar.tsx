import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Heart, Gift, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { ErrorState } from "@/components/common/ErrorState";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { Reveal } from "@/components/common/Reveal";
import { ListRowsSkeleton, StatsRowSkeleton } from "@/components/common/skeletons";
import { DonorDashboard } from "@/components/DonorDashboard";
import { DonorRequestsList } from "@/components/DonorRequestsList";
import { useNavigate, Link } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const reasons = [
  {
    title: "Alguém está esperando esse título",
    description: "Cada pedido na lista é de uma pessoa que precisa do livro e não tem como comprá-lo agora.",
  },
  {
    title: "Você escolhe o pedido",
    description: "Veja a justificativa, aceite, compre e envie. O rastreio fica registrado na plataforma.",
  },
  {
    title: "O ciclo fecha na entrega",
    description: "A solicitação só se conclui quando quem pediu confirma o recebimento.",
  },
];

const Doar = () => {
  const { user } = useAuth();
  const { isComplete } = useProfile(user?.id);
  const navigate = useNavigate();
  const [isDoador, setIsDoador] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkUserType = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("tipo_usuario, is_admin")
        .eq("user_id", user.id)
        .single();

      if (profileError) throw profileError;

      // Admin ou doador podem acessar a área do doador
      setIsDoador(profile?.tipo_usuario === "doador" || profile?.is_admin === true);
    } catch (err) {
      // Antes o erro só ia para o console: a tela caía no ramo "seu cadastro é
      // de consumidor", que é uma afirmação falsa quando a consulta falhou.
      setError(getErrorMessage(err, "Não foi possível verificar seu perfil de doador."));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    checkUserType();
  }, [checkUserType]);

  const showMarketing = !loading && !error && !isDoador;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main id="conteudo">
        <PageHeader
          title="Doar um livro"
          description="Escolha um pedido, compre o livro e envie. A plataforma acompanha até a entrega."
        />

        {showMarketing && (
          <section className="border-b py-16 md:py-20">
            <div className="container mx-auto">
              <Reveal>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  Por que doar
                </h2>
                <p className="mt-2 text-lg text-muted-foreground">
                  Três passos, do aceite à confirmação.
                </p>
              </Reveal>
              <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                {reasons.map((reason, index) => (
                  <Reveal key={reason.title} delay={index * 70}>
                    <li className="border-t pt-6">
                      <span className="tabular-figures text-sm font-medium text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-3 text-lg font-semibold text-foreground">{reason.title}</h3>
                      <p className="measure mt-2 leading-relaxed text-muted-foreground">
                        {reason.description}
                      </p>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </section>
        )}

        <section className="py-12 md:py-16">
          <div className="container mx-auto">
            {loading ? (
              <div className="space-y-8">
                <StatsRowSkeleton />
                <ListRowsSkeleton count={3} />
              </div>
            ) : error ? (
              <ErrorState
                title="Não foi possível abrir a área do doador"
                description={error}
                onRetry={() => checkUserType()}
              />
            ) : !user ? (
              <EmptyState
                icon={Gift}
                title="Entre para ver os pedidos"
                description="Com uma conta de doador você escolhe uma solicitação e acompanha o envio."
                action={
                  <Button variant="donate" size="lg" onClick={() => navigate("/auth")}>
                    Fazer login
                  </Button>
                }
              />
            ) : !isDoador ? (
              <EmptyState
                icon={Heart}
                title="Esta área é para quem doa"
                description="Seu cadastro é de consumidor. Uma conta não solicita e doa ao mesmo tempo."
                action={
                  <Button variant="hero" size="lg" onClick={() => navigate("/solicitar")}>
                    Solicitar um livro
                  </Button>
                }
              />
            ) : (
              <div>
                <DonorDashboard userId={user.id} />
                {!isComplete && (
                  <Alert className="mb-6 border-warning/30 bg-warning/5">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Perfil incompleto (RN04)</AlertTitle>
                    <AlertDescription className="space-y-2">
                      <p>
                        Complete nome, telefone e endereço (valide o CEP) para aceitar doações.
                        Você ainda pode ver as solicitações disponíveis.
                      </p>
                      <Button variant="outline" size="sm" asChild>
                        <Link to="/perfil">Completar perfil</Link>
                      </Button>
                    </AlertDescription>
                  </Alert>
                )}
                <DonorRequestsList userId={user.id} canAccept={isComplete} />
              </div>
            )}
          </div>
        </section>

        {showMarketing && (
          <section className="border-t bg-muted/40 py-16 md:py-20">
            <div className="container mx-auto">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Cada livro chega a alguém
              </h2>
              <p className="measure mt-3 text-lg leading-relaxed text-muted-foreground">
                Dúvidas sobre o processo? Fale com a gente — a equipe responde pelo contato do site.
              </p>
              <Button className="mt-8" size="lg" asChild>
                <Link to="/contato">Entrar em contato</Link>
              </Button>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Doar;
