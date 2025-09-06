import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Heart, Gift, BookCheck, Users, Shield } from "lucide-react";

const ComoFunciona = () => {
  const steps = [
    {
      icon: Search,
      title: "1. Solicite um livro",
      description: "Busque pelo livro que você precisa usando nossa integração com a Google Books API. Você pode fazer 1 solicitação por mês.",
      details: ["Pesquise por título ou autor", "Veja informações detalhadas", "Clique em 'Solicitar'"]
    },
    {
      icon: Heart,
      title: "2. Um doador atende",
      description: "Membros da comunidade visualizam sua solicitação e podem escolher atender seu pedido comprando e enviando o livro.",
      details: ["Doadores veem sua solicitação", "Escolhem ajudar", "Compram e enviam o livro"]
    },
    {
      icon: Gift,
      title: "3. Você recebe e confirma",
      description: "Acompanhe o rastreio do seu livro e confirme o recebimento para finalizar o processo e avaliar a experiência.",
      details: ["Acompanhe pelo código de rastreio", "Receba em casa", "Confirme e avalie"]
    }
  ];

  const benefits = [
    {
      icon: BookCheck,
      title: "Acesso à Educação",
      description: "Democratizamos o acesso aos livros, permitindo que mais pessoas tenham acesso ao conhecimento."
    },
    {
      icon: Users,
      title: "Comunidade Solidária",
      description: "Construímos uma rede de pessoas dispostas a ajudar umas às outras através da educação."
    },
    {
      icon: Shield,
      title: "Processo Seguro",
      description: "Sistema de rastreamento e confirmação garante transparência e segurança nas doações."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        {/* Hero */}
        <section className="py-20 bg-hero-gradient text-white">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Como Funciona</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Entenda o processo simples e seguro da nossa plataforma de doação de livros
            </p>
          </div>
        </section>

        {/* Processo */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step, index) => {
                const IconComponent = step.icon;
                return (
                  <Card key={index} className="p-8 hover:shadow-lg transition-all">
                    <CardContent className="pt-6">
                      <div className="mb-6 inline-flex p-4 rounded-full bg-primary/10">
                        <IconComponent className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold mb-4 text-foreground">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {step.description}
                      </p>
                      <ul className="space-y-2">
                        {step.details.map((detail, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-center">
                            <span className="w-2 h-2 bg-primary rounded-full mr-2 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefícios */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4 text-foreground">Por que MINDÊ LIVROS?</h2>
              <p className="text-xl text-muted-foreground">
                Os benefícios da nossa plataforma solidária
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => {
                const IconComponent = benefit.icon;
                return (
                  <Card key={index} className="p-6 text-center">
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
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default ComoFunciona;