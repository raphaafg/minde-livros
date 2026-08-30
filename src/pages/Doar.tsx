import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, Gift, BookHeart, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { ErrorState } from "@/components/common/ErrorState";
import { ListRowsSkeleton, StatsRowSkeleton } from "@/components/common/skeletons";
import { DonorDashboard } from "@/components/DonorDashboard";
import { DonorRequestsList } from "@/components/DonorRequestsList";
import { useNavigate, Link } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
        .from('profiles')
        .select('tipo_usuario, is_admin')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      // Admin ou doador podem acessar a área do doador
      setIsDoador(profile?.tipo_usuario === 'doador' || profile?.is_admin === true);
    } catch (err) {
      // Antes o erro só ia para o console: a tela caía no ramo "seu cadastro é
      // de consumidor", que é uma afirmação falsa quando a consulta falhou.
      setError(getErrorMessage(err, 'Não foi possível verificar seu perfil de doador.'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    checkUserType();
  }, [checkUserType]);

  const benefits = [
    {
      icon: Heart,
      title: "Transforme Vidas",
      description: "Sua doação pode mudar a vida de alguém através do acesso ao conhecimento."
    },
    {
      icon: Users,
      title: "Faça Parte da Comunidade",
      description: "Junte-se a centenas de doadores que já fazem a diferença."
    },
    {
      icon: BookHeart,
      title: "Processo Simples",
      description: "Veja as solicitações, escolha ajudar e acompanhe o impacto."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        {/* Hero */}
        <section className="py-20 bg-hero-gradient text-white">
          <div className="container mx-auto px-4 text-center">
            <Gift className="h-16 w-16 mx-auto mb-6 opacity-90" />
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Quero Doar</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Ajude alguém a ter acesso ao conhecimento. Seja um doador e transforme vidas!
            </p>
          </div>
        </section>

        {/* Benefícios */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4 text-foreground">Por que Doar?</h2>
              <p className="text-xl text-muted-foreground">
                Veja como sua doação faz a diferença
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              {benefits.map((benefit, index) => {
                const IconComponent = benefit.icon;
                return (
                  <Card key={index} className="text-center p-6">
                    <CardContent className="pt-6">
                      <div className="mb-4 inline-flex p-3 rounded-full bg-secondary/10">
                        <IconComponent className="h-6 w-6 text-secondary" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2 text-foreground">
                        {benefit.title}
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        {benefit.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Área do Doador */}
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
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-2 justify-center">
                    <Heart className="h-6 w-6 text-secondary" />
                    Área do Doador
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-6">
                      Para acessar a área do doador, você precisa estar logado.
                    </p>
                    <Button 
                      variant="donate" 
                      size="lg"
                      onClick={() => navigate('/auth')}
                    >
                      Fazer Login
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : !isDoador ? (
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-2 justify-center">
                    <Heart className="h-6 w-6 text-secondary" />
                    Área do Doador
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-6">
                      Seu cadastro é de consumidor. Para doar, você precisa criar uma conta como doador.
                    </p>
                    <Button 
                      variant="donate" 
                      size="lg"
                      onClick={() => navigate('/auth')}
                    >
                      Criar Conta de Doador
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-2 text-foreground flex items-center gap-2 justify-center">
                    <Heart className="h-8 w-8 text-secondary" />
                    Área do Doador
                  </h2>
                  <p className="text-muted-foreground">
                    Gerencie suas doações e ajude quem precisa
                  </p>
                </div>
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

        {/* Call to Action */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6 text-foreground">
              Juntos Podemos Mais
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Cada livro doado é uma oportunidade de conhecimento compartilhada.
              Faça parte desta comunidade solidária!
            </p>
            <Button variant="hero" size="lg" asChild>
              <Link to="/contato">Entrar em contato</Link>
            </Button>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Doar;