import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, MessageCircle, Instagram, MapPin } from "lucide-react";

const Contato = () => {
  const contactMethods = [
    {
      icon: MessageCircle,
      title: "WhatsApp",
      description: "Fale conosco pelo WhatsApp",
      contact: "+55 (11) 99999-9999",
      link: "https://wa.me/5511999999999",
      color: "text-green-500"
    },
    {
      icon: Instagram,
      title: "Instagram",
      description: "Siga-nos no Instagram",
      contact: "@mindelivros",
      link: "https://instagram.com/mindelivros",
      color: "text-pink-500"
    },
    {
      icon: Mail,
      title: "E-mail",
      description: "Envie um e-mail",
      contact: "contato@mindelivros.com.br",
      link: "mailto:contato@mindelivros.com.br",
      color: "text-blue-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        {/* Hero */}
        <section className="py-20 bg-hero-gradient text-white">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Contato</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Entre em contato conosco. Estamos aqui para ajudar!
            </p>
          </div>
        </section>

        {/* Conteúdo */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12">
              {/* Formulário */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">Envie uma mensagem</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-6">
                      <div>
                        <Label htmlFor="name">Nome *</Label>
                        <Input id="name" placeholder="Seu nome completo" />
                      </div>
                      <div>
                        <Label htmlFor="email">E-mail *</Label>
                        <Input id="email" type="email" placeholder="seu@email.com" />
                      </div>
                      <div>
                        <Label htmlFor="subject">Assunto</Label>
                        <Input id="subject" placeholder="Assunto da mensagem" />
                      </div>
                      <div>
                        <Label htmlFor="message">Mensagem *</Label>
                        <Textarea 
                          id="message" 
                          placeholder="Escreva sua mensagem aqui..."
                          rows={6}
                        />
                      </div>
                      <Button variant="hero" className="w-full">
                        Enviar Mensagem
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Informações de Contato */}
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">
                    Outras formas de contato
                  </h2>
                  <div className="space-y-4">
                    {contactMethods.map((method, index) => {
                      const IconComponent = method.icon;
                      return (
                        <Card key={index} className="p-4">
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-full bg-muted ${method.color}`}>
                              <IconComponent className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground">
                                {method.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {method.description}
                              </p>
                              <a 
                                href={method.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium text-primary hover:underline"
                              >
                                {method.contact}
                              </a>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">
                        Nosso Propósito
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        O MINDÊ LIVROS é um movimento que acredita no poder 
                        transformador da educação. Através da nossa plataforma, 
                        conectamos pessoas solidárias que desejam compartilhar 
                        conhecimento com aqueles que precisam de acesso aos livros.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Contato;