import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Search, Clock, AlertCircle } from "lucide-react";

const Solicitar = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        {/* Hero */}
        <section className="py-20 bg-hero-gradient text-white">
          <div className="container mx-auto px-4 text-center">
            <BookOpen className="h-16 w-16 mx-auto mb-6 opacity-90" />
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Solicitar Livro</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Encontre o livro que você precisa e faça sua solicitação para a comunidade
            </p>
          </div>
        </section>

        {/* Conteúdo */}
        <section className="py-20">
          <div className="container mx-auto px-4 max-w-4xl">
            
            {/* Informações importantes */}
            <Card className="mb-8 border-accent/20 bg-accent/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <AlertCircle className="h-6 w-6 text-accent mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">
                      Importante saber antes de solicitar
                    </h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-accent rounded-full" />
                        Você pode solicitar apenas 1 livro por mês
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-accent rounded-full" />
                        O livro será comprado e enviado por um doador da comunidade
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-accent rounded-full" />
                        Você receberá o código de rastreio para acompanhar
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Área de busca */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Search className="h-6 w-6" />
                  Buscar Livro
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-4 text-foreground">
                    Em breve!
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    A funcionalidade de busca e solicitação de livros está sendo desenvolvida.
                    <br />
                    Em breve você poderá pesquisar livros e fazer suas solicitações.
                  </p>
                  <p className="text-sm text-muted-foreground mb-6">
                    Recursos que estarão disponíveis:
                  </p>
                  <ul className="text-left max-w-md mx-auto space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-primary rounded-full" />
                      Busca integrada com Google Books API
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-primary rounded-full" />
                      Informações detalhadas dos livros
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-primary rounded-full" />
                      Sistema de solicitações com justificativa
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-primary rounded-full" />
                      Acompanhamento de status em tempo real
                    </li>
                  </ul>
                  <Button variant="hero" className="mt-8">
                    Notificar-me quando estiver pronto
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Solicitar;