import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="flex min-h-[70vh] items-center">
        <div className="container mx-auto py-24">
          <p className="tabular-figures text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">
            404
          </p>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Página não encontrada
          </h1>
          <p className="measure mt-3 text-muted-foreground">
            Esse endereço não existe ou foi movido. Volte à Home ou fale com a gente se achar que
            isso é um erro.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/">Voltar para a Home</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contato">Reportar problema</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
