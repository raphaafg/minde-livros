import { useState, type FormEvent } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FieldMessage } from "@/components/common/FieldMessage";
import { Mail, MessageCircle, Instagram, MapPin } from "lucide-react";

const CONTACT_EMAIL = "contato@mindelivros.com.br";

interface ContatoErrors {
  name?: string;
  email?: string;
  message?: string;
}

function validateContato(form: HTMLFormElement): ContatoErrors {
  const data = new FormData(form);
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();
  const errors: ContatoErrors = {};

  if (name.length < 2) errors.name = "Informe seu nome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Informe um e-mail válido.";
  if (message.length < 10) errors.message = "Escreva pelo menos 10 caracteres.";

  return errors;
}

const Contato = () => {
  const [errors, setErrors] = useState<ContatoErrors>({});

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const next = validateContato(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim() || "Contato pelo site";
    const message = String(data.get("message") ?? "").trim();

    // Não há backend de contato: o envio real é o cliente de e-mail do usuário.
    const body = `Nome: ${name}\nE-mail: ${email}\n\n${message}`;
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
  };

  const contactMethods = [
    {
      icon: MessageCircle,
      title: "WhatsApp",
      description: "Fale conosco pelo WhatsApp",
      contact: "+55 (11) 99999-9999",
      link: "https://wa.me/5511999999999",
      tone: "text-secondary",
    },
    {
      icon: Instagram,
      title: "Instagram",
      description: "Siga-nos no Instagram",
      contact: "@mindelivros",
      link: "https://instagram.com/mindelivros",
      tone: "text-highlight",
    },
    {
      icon: Mail,
      title: "E-mail",
      description: "Envie um e-mail",
      contact: CONTACT_EMAIL,
      link: `mailto:${CONTACT_EMAIL}`,
      tone: "text-primary",
    },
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
                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                      <div className="space-y-2">
                        <Label htmlFor="name">Nome</Label>
                        <Input
                          id="name"
                          name="name"
                          autoComplete="name"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby="name-error"
                        />
                        <FieldMessage id="name-error">{errors.name}</FieldMessage>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby="email-error"
                        />
                        <FieldMessage id="email-error">{errors.email}</FieldMessage>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject">Assunto</Label>
                        <Input id="subject" name="subject" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Mensagem</Label>
                        <Textarea
                          id="message"
                          name="message"
                          rows={6}
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby="message-error"
                        />
                        <FieldMessage id="message-error">{errors.message}</FieldMessage>
                      </div>
                      <Button type="submit" variant="hero" className="w-full">
                        Enviar mensagem
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        O envio abre o seu aplicativo de e-mail. Ainda não há formulário no servidor.
                      </p>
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
                            <div className={`p-3 rounded-full bg-muted ${method.tone}`}>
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