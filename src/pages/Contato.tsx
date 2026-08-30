import { useState, type FormEvent } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FieldMessage } from "@/components/common/FieldMessage";
import { PageHeader } from "@/components/common/PageHeader";
import { Mail, MessageCircle, Instagram } from "lucide-react";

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

const contactMethods = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    description: "Fale conosco pelo WhatsApp",
    contact: "+55 (11) 99999-9999",
    link: "https://wa.me/5511999999999",
  },
  {
    icon: Instagram,
    title: "Instagram",
    description: "Siga-nos no Instagram",
    contact: "@mindelivros",
    link: "https://instagram.com/mindelivros",
  },
  {
    icon: Mail,
    title: "E-mail",
    description: "Envie um e-mail",
    contact: CONTACT_EMAIL,
    link: `mailto:${CONTACT_EMAIL}`,
  },
];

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

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main id="conteudo">
        <PageHeader
          title="Contato"
          description="Fale com a gente. O formulário abre o seu aplicativo de e-mail — ainda não há envio no servidor."
        />

        <section className="py-12 md:py-16">
          <div className="container mx-auto">
            <div className="grid gap-12 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold tracking-tight">Envie uma mensagem</CardTitle>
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
                    <Button type="submit" className="w-full">
                      Enviar mensagem
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      O envio abre o seu aplicativo de e-mail. Ainda não há formulário no servidor.
                    </p>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">
                    Outras formas de contato
                  </h2>
                  <ul className="mt-6 space-y-6">
                    {contactMethods.map((method) => {
                      const IconComponent = method.icon;
                      return (
                        <li key={method.title} className="flex gap-4 border-t pt-5">
                          <span className="mt-0.5 text-muted-foreground">
                            <IconComponent className="size-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-medium text-foreground">{method.title}</h3>
                            <p className="text-sm text-muted-foreground">{method.description}</p>
                            <a
                              href={method.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-block text-sm font-medium text-primary hover:underline"
                            >
                              {method.contact}
                            </a>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="border-t pt-6">
                  <h2 className="font-semibold text-foreground">Nosso propósito</h2>
                  <p className="measure mt-2 text-sm leading-relaxed text-muted-foreground">
                    O MINDÊ LIVROS conecta quem precisa de um livro a quem quer doar. Educação
                    acessível, com o pedido acompanhado até a entrega.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Contato;
