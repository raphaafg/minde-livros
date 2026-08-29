import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConsumerRequestCard } from "@/components/ConsumerRequestCard";
import { ConsumerDashboard } from "@/components/ConsumerDashboard";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import { BookOpen, AlertCircle, Loader2 } from "lucide-react";
import type { Solicitacao } from "@/services/solicitacoes";

const MinhasSolicitacoes = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConsumidor, setIsConsumidor] = useState(false);

  const fetchSolicitacoes = async () => {
    if (!user) return;

    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("tipo_usuario, is_admin")
        .eq("user_id", user.id)
        .single();

      if (profileError) throw profileError;

      const podeAcessar =
        profile?.tipo_usuario === "consumidor" || profile?.is_admin === true;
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
    } catch (error) {
      toast({
        title: "Erro ao carregar",
        description: getErrorMessage(error, "Não foi possível carregar suas solicitações."),
        variant: "destructive",
      });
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

  if (authLoading || (user && loading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="pt-16">
        <section className="py-20 bg-hero-gradient text-white">
          <div className="container mx-auto px-4 text-center">
            <BookOpen className="h-16 w-16 mx-auto mb-6 opacity-90" />
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Minhas Solicitações</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Acompanhe o status dos livros que você solicitou
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-5xl">
            {!isConsumidor ? (
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle className="text-center">Área do consumidor</CardTitle>
                </CardHeader>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground mb-6">
                    Esta página é para consumidores acompanharem suas solicitações.
                  </p>
                  <Button variant="hero" onClick={() => navigate("/doar")}>
                    Ir para área do doador
                  </Button>
                </CardContent>
              </Card>
            ) : solicitacoes.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-6">
                  Você ainda não fez nenhuma solicitação.
                </p>
                <Button variant="hero" onClick={() => navigate("/solicitar")}>
                  Solicitar um livro
                </Button>
              </div>
            ) : (
              <>
                <ConsumerDashboard userId={user.id} />
                <div className="grid md:grid-cols-2 gap-4">
                  {solicitacoes.map((solicitacao) => (
                    <ConsumerRequestCard
                      key={solicitacao.id}
                      solicitacao={solicitacao}
                      onUpdate={fetchSolicitacoes}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default MinhasSolicitacoes;
