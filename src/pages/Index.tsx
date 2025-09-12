import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Users, Heart, TrendingUp, Search, Gift } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import heroImage from "@/assets/workflow-diagram.jpg";

const Index = () => {
  const steps = [
    {
      icon: Search,
      title: "Solicite um livro",
      description: "Busque pelo livro que você precisa em nossa plataforma"
    },
    {
      icon: Heart,
      title: "Um doador atende",
      description: "Alguém da comunidade se oferece para doar o livro"
    },
    {
      icon: Gift,
      title: "Você recebe e confirma",
      description: "Receba o livro e confirme o recebimento para finalizar"
    }
  ];

  const impactStats = [
    { number: "1.2K+", label: "Pedidos atendidos" },
    { number: "850+", label: "Doadores ativos" },
    { number: "2.5K+", label: "Livros entregues" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-16 pb-20 bg-hero-gradient relative overflow-hidden">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-white">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              MINDÊ LIVROS
            </h1>
            <p className="text-xl opacity-90">
              <span className="font-semibold">Movimento de Inclusão e Navegação</span><br />
              <span className="font-semibold">para Doação e Educação</span>
            </p>
            <p className="text-lg opacity-80">
              Conectando pessoas que precisam de livros a pessoas que desejam doar.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button variant="request" size="lg" className="text-lg" asChild>
                <Link to="/solicitar">
                  📖 Solicitar Livro
                </Link>
              </Button>
              <Button variant="donate" size="lg" className="text-lg" asChild>
                <Link to="/doar">
                  🤝 Quero Doar
                </Link>
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <img 
              src={heroImage} 
              alt="Diagrama mostrando como funciona o processo de doação de livros no MINDÊ LIVROS"
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Como Funciona */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-foreground">Como Funciona</h2>
            <p className="text-xl text-muted-foreground">
              Simples, rápido e solidário
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <Card key={index} className="text-center p-8 hover:shadow-lg transition-all">
                  <CardContent className="pt-6">
                    <div className="mb-6 inline-flex p-4 rounded-full bg-primary/10">
                      <IconComponent className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4 text-foreground">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Impacto Social */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-16">
            <h2 className="text-4xl font-bold mb-4 text-foreground">Nosso Impacto</h2>
            <p className="text-xl text-muted-foreground">
              Juntos estamos transformando vidas através da educação
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {impactStats.map((stat, index) => (
              <div key={index} className="space-y-4">
                <div className="text-5xl font-bold text-primary">
                  {stat.number}
                </div>
                <div className="text-lg font-medium text-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16">
            <Button variant="hero" size="lg" className="text-lg" asChild>
              <Link to="/doar">
                Faça Parte Dessa Comunidade
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
