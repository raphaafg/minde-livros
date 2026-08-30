import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchEstatisticasPublicas } from "@/services/stats";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { heroCtasForRole, impactCtaForRole } from "@/lib/nav";
import heroImage from "@/assets/hero-doacao.webp";

const steps = [
  {
    title: "Solicite um livro",
    description: "Busque o título que você precisa e conte por que ele importa para você.",
  },
  {
    title: "Um doador atende",
    description: "Alguém da comunidade escolhe o seu pedido, compra e envia o livro.",
  },
  {
    title: "Você recebe e confirma",
    description: "Acompanhe o envio pelo rastreio e confirme o recebimento para encerrar.",
  },
];

function Stats() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["estatisticas-publicas"],
    queryFn: fetchEstatisticasPublicas,
    staleTime: 5 * 60 * 1000,
  });

  // Numa landing, um bloco de erro pesa mais do que a ausência do dado.
  // A falha já é silenciosa por escolha: o resto da página continua íntegro.
  if (isError) return null;

  if (isLoading) {
    return (
      <dl className="grid gap-10 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Skeleton className="h-12 w-24" />
            <Skeleton className="mt-3 h-4 w-32" />
          </div>
        ))}
      </dl>
    );
  }

  const total =
    (data?.total_solicitacoes ?? 0) + (data?.total_doadores ?? 0) + (data?.total_consumidores ?? 0);

  // Plataforma recém-lançada: três zeros comunicam abandono. Um convite, não.
  if (total === 0) {
    return (
      <p className="measure text-lg leading-relaxed text-muted-foreground">
        A comunidade está começando agora. Seja uma das primeiras pessoas a pedir um livro — ou a
        realizar o pedido de alguém.
      </p>
    );
  }

  const items = [
    { value: data?.total_entregues ?? 0, label: "Livros entregues" },
    { value: data?.total_doadores ?? 0, label: "Doadores na comunidade" },
    { value: data?.total_consumidores ?? 0, label: "Pessoas atendidas" },
  ];

  return (
    <dl className="grid gap-10 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label}>
          <dd className="tabular-figures text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {item.value}
          </dd>
          <dt className="mt-2 text-sm text-muted-foreground">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}

const Index = () => {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const heroCtas = heroCtasForRole(profile?.tipo_usuario, Boolean(user));
  const impactCta = impactCtaForRole(profile?.tipo_usuario, Boolean(user));

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main id="conteudo">
        <section className="pt-28 md:pt-36">
          <div className="container mx-auto pb-16 md:pb-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
              <Reveal className="max-w-xl">
                <p className="text-sm font-medium text-muted-foreground">
                  Movimento de Inclusão e Navegação para Doação e Educação
                </p>
                <h1 className="mt-4 text-4xl font-semibold leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
                  Livros que chegam a quem precisa
                </h1>
                <p className="measure mt-6 text-lg leading-relaxed text-muted-foreground">
                  O MINDÊ LIVROS conecta quem precisa de um livro a quem quer doar. Gratuito,
                  transparente e acompanhado do pedido até a entrega.
                </p>
                {heroCtas.length > 0 && (
                  <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                    {heroCtas.map((cta) => (
                      <Button key={cta.href} size="lg" variant={cta.variant} asChild>
                        <Link to={cta.href}>{cta.label}</Link>
                      </Button>
                    ))}
                  </div>
                )}
              </Reveal>

              <Reveal delay={80}>
                <img
                  src={heroImage}
                  alt="Uma pessoa entregando uma pilha de livros para outra, que estende as mãos para receber"
                  width={1536}
                  height={1024}
                  loading="eager"
                  fetchPriority="high"
                  className="w-full rounded-2xl"
                />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="border-t py-20 md:py-28">
          <div className="container mx-auto">
            <Reveal className="max-w-xl">
              <h2 className="text-3xl font-semibold text-foreground sm:text-4xl">Como funciona</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
                Três passos, do pedido à confirmação de entrega.
              </p>
            </Reveal>

            {/* Sem cards: numeração e espaço já separam os passos. Uma borda em
                volta de cada bloco só adicionaria ruído. */}
            <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
              {steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 70}>
                  <li className="border-t pt-6">
                    <span className="tabular-figures text-sm font-medium text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-foreground">{step.title}</h3>
                    <p className="measure mt-2 leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t bg-muted/40 py-20 md:py-28">
          <div className="container mx-auto">
            <Reveal className="max-w-xl">
              <h2 className="text-3xl font-semibold text-foreground sm:text-4xl">Nosso impacto</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
                Números reais da comunidade, atualizados a cada acesso.
              </p>
            </Reveal>

            <Reveal className="mt-14">
              <Stats />
            </Reveal>

            <Reveal className="mt-14">
              <Button size="lg" asChild>
                <Link to={impactCta.href}>{impactCta.label}</Link>
              </Button>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
