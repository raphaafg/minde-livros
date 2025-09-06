import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, Gift, Clock, BookHeart } from "lucide-react";

const Doar = () => {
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

            {/* Em desenvolvimento */}
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 justify-center">
                  <Heart className="h-6 w-6 text-secondary" />
                  Área do Doador
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-4 text-foreground">
                    Plataforma em Desenvolvimento
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Estamos preparando uma experiência incrível para nossos doadores.
                    <br />
                    Em breve você poderá:
                  </p>
                  <ul className="text-left max-w-md mx-auto space-y-3 text-sm text-muted-foreground mb-8">
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-secondary rounded-full" />
                      Ver solicitações de livros em tempo real
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-secondary rounded-full" />
                      Escolher quais pedidos atender
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-secondary rounded-full" />
                      Acompanhar suas doações
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-secondary rounded-full" />
                      Ver o impacto das suas ações
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-secondary rounded-full" />
                      Dashboard completo com estatísticas
                    </li>
                  </ul>
                  <div className="space-y-3">
                    <Button variant="donate" size="lg" className="w-full max-w-xs">
                      Quero ser Notificado
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Seja um dos primeiros a saber quando a plataforma estiver pronta
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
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