import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, AlertCircle, Search } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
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

      <main id="conteudo">
        <PageHeader
          containerClassName="max-w-4xl"
          title="Solicitar um livro"
          description="Busque o título que você precisa. Um doador da comunidade compra e envia."
        />

        <section className="py-12 md:py-16">
          <div className="container mx-auto max-w-4xl">
            {isPageLoading ? (
              <FormFieldsSkeleton count={1} />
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

            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              Um livro por mês. O doador envia com rastreio para você acompanhar.
            </p>

            <Card>
              <CardContent className="space-y-6 p-5 sm:p-6">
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
      </main>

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