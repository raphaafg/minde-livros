import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PageHeader } from "@/components/common/PageHeader";
import { Reveal } from "@/components/common/Reveal";

const steps = [
  {
    title: "Solicite um livro",
    description:
      "Busque o título na integração com o Google Books. Vale um pedido por mês, enquanto o anterior não for cancelado.",
    details: ["Pesquise por título, autor ou ISBN", "Veja a ficha do livro", "Conte por que ele importa para você"],
  },
  {
    title: "Um doador atende",
    description:
      "Quem doa vê o pedido, aceita, compra e envia. Você não precisa procurar quem vai ajudar.",
    details: ["O pedido aparece na lista pública de doadores", "Alguém aceita e registra a compra", "O envio leva código de rastreio"],
  },
  {
    title: "Você recebe e confirma",
    description:
      "Acompanhe o rastreio e confirme o recebimento. Só então o ciclo se encerra — e você pode avaliar a experiência.",
    details: ["Acompanhe pelo código", "Confirme quando o livro chegar", "Avalie, se quiser"],
  },
];

const principles = [
  {
    title: "Acesso à educação",
    description: "O pedido existe para quem precisa do livro e não tem como comprá-lo agora.",
  },
  {
    title: "Comunidade, não marketplace",
    description: "Não há pagamento na plataforma. Quem doa compra e envia por conta própria.",
  },
  {
    title: "Rastro até a entrega",
    description: "Aceite, compra, envio e confirmação são etapas visíveis para os dois lados.",
  },
];

const ComoFunciona = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main id="conteudo">
        <PageHeader
          title="Como funciona"
          description="Do pedido à confirmação, em três passos. Sem taxa e com rastreio."
        />

        <section className="py-16 md:py-24">
          <div className="container mx-auto">
            <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
              {steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 70}>
                  <li className="border-t pt-6">
                    <span className="tabular-figures text-sm font-medium text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="mt-3 text-xl font-semibold text-foreground">{step.title}</h2>
                    <p className="measure mt-3 leading-relaxed text-muted-foreground">{step.description}</p>
                    <ul className="mt-5 space-y-2">
                      {step.details.map((detail) => (
                        <li key={detail} className="text-sm text-muted-foreground">
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t bg-muted/40 py-16 md:py-24">
          <div className="container mx-auto">
            <Reveal>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                O que a plataforma garante
              </h2>
              <p className="mt-2 text-lg text-muted-foreground">
                Três princípios, sem jargão.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {principles.map((item, index) => (
                <Reveal key={item.title} delay={index * 70}>
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="measure mt-2 leading-relaxed text-muted-foreground">{item.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ComoFunciona;
