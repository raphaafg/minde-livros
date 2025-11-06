import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, Gift, Clock, BookHeart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DonorDashboard } from "@/components/DonorDashboard";
import { DonorRequestsList } from "@/components/DonorRequestsList";
import { useNavigate } from "react-router-dom";

const Doar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isDoador, setIsDoador] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkUserType() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('tipo_usuario, is_admin')
          .eq('user_id', user.id)
          .single();

        // Admin ou doador podem acessar a área do doador
        setIsDoador(profile?.tipo_usuario === 'doador' || profile?.is_admin === true);
      } catch (error) {
        console.error('Erro ao verificar tipo de usuário:', error);
      } finally {
        setLoading(false);
      }
    }

    checkUserType();
  }, [user]);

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
              <div className="text-center py-12">
                <p className="text-muted-foreground">Carregando...</p>
              </div>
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
                <DonorRequestsList userId={user.id} />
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
            <Button variant="hero" size="lg">
              Entrar em Contato
            </Button>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Doar;