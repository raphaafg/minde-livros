import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, AlertCircle, Search } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { BookResultsSkeleton, FormFieldsSkeleton } from "@/components/common/skeletons";
import { StaggerItem } from "@/components/common/Stagger";
import { useGoogleBooks, type BookSearchResult } from "@/hooks/useGoogleBooks";
import { BookSearchCard } from "@/components/BookSearchCard";
import { BookRequestModal } from "@/components/BookRequestModal";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const Solicitar = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile, isComplete, loading: profileLoading } = useProfile(user?.id);
  const { books, loading, error, searchBooks, clearResults } = useGoogleBooks();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState<BookSearchResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isConsumidor = profile?.tipo_usuario === "consumidor";

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Você precisa estar logado para solicitar livros");
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      searchBooks(searchQuery);
    }
  };

  const handleBookSelect = (book: BookSearchResult) => {
    if (!isConsumidor) {
      toast.error("Apenas consumidores podem solicitar livros.");
      return;
    }
    if (!isComplete) {
      toast.error("Complete seu perfil antes de solicitar um livro.");
      navigate("/perfil");
      return;
    }
    setSelectedBook(book);
    setIsModalOpen(true);
  };

  const handleRequestSuccess = () => {
    clearResults();
    setSearchQuery("");
  };

  if (!authLoading && !user) {
    return null;
  }

  const isPageLoading = authLoading || profileLoading;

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
            {isPageLoading ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Search className="h-6 w-6" />
                    Buscar Livro
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FormFieldsSkeleton count={1} />
                </CardContent>
              </Card>
            ) : !isConsumidor ? (
              <EmptyState
                icon={BookOpen}
                title="Esta área é para quem precisa de um livro"
                description="Seu cadastro é de doador. Uma conta não solicita e doa ao mesmo tempo."
                action={
                  <Button variant="donate" onClick={() => navigate("/doar")}>
                    Ir para área do doador
                  </Button>
                }
              />
            ) : (
              <>
            {!isComplete && (
              <Alert className="mb-8 border-warning/30 bg-warning/5">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Perfil incompleto (RN04)</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p>
                    Preencha nome, telefone e endereço (valide o CEP) antes de solicitar um livro.
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/perfil">Completar perfil</Link>
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {/* Informações importantes */}
            <Card className="mb-8 border-highlight/25 bg-highlight/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <AlertCircle className="h-6 w-6 text-highlight mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">
                      Importante saber antes de solicitar
                    </h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-highlight rounded-full" />
                        Você pode solicitar apenas 1 livro por mês
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-highlight rounded-full" />
                        O livro será comprado e enviado por um doador da comunidade
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-highlight rounded-full" />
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
              <CardContent className="space-y-6">
                {/* Search Input — form real: Enter submete e leitores de tela
                    anunciam o campo como busca */}
                <form role="search" onSubmit={handleSearch} className="flex gap-2">
                  <label htmlFor="busca-livro" className="sr-only">
                    Buscar livro por título, autor ou ISBN
                  </label>
                  <Input
                    id="busca-livro"
                    type="search"
                    placeholder="Digite o título, autor ou ISBN do livro..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button
                    type="submit"
                    aria-label="Buscar"
                    isLoading={loading}
                    disabled={!searchQuery.trim() || !isComplete}
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </form>

                {error && (
                  <ErrorState
                    title="A busca não retornou resultados"
                    description={error}
                    onRetry={() => handleSearch()}
                    isRetrying={loading}
                    className="py-8"
                  />
                )}

                {loading && <BookResultsSkeleton />}

                {/* Search Results */}
                {!loading && books.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-4">Resultados da busca ({books.length})</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {books.map((book, index) => (
                        <StaggerItem key={book.id} index={index}>
                          <BookSearchCard
                            book={book}
                            onSelect={handleBookSelect}
                          />
                        </StaggerItem>
                      ))}
                    </div>
                  </div>
                )}

                {!loading && searchQuery && books.length === 0 && !error && (
                  <EmptyState
                    icon={BookOpen}
                    title={`Nenhum resultado para "${searchQuery}"`}
                    description="Revise a grafia ou tente pelo ISBN — a busca usa o catálogo do Google Books."
                    className="py-8"
                  />
                )}

                {!loading && !searchQuery && books.length === 0 && (
                  <EmptyState
                    icon={Search}
                    title="Encontre seu livro"
                    description="Busque por título, autor ou ISBN. Você verá os detalhes antes de solicitar."
                  />
                )}
              </CardContent>
            </Card>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Book Request Modal */}
      <BookRequestModal
        book={selectedBook}
        isOpen={isModalOpen && isConsumidor}
        profileComplete={isComplete}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedBook(null);
        }}
        onSuccess={handleRequestSuccess}
      />
      
      <Footer />
    </div>
  );
};

export default Solicitar;