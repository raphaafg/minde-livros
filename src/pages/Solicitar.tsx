import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, AlertCircle, Clock, Search, Loader2 } from "lucide-react";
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
  const { isComplete, loading: profileLoading } = useProfile(user?.id);
  const { books, loading, error, searchBooks, clearResults } = useGoogleBooks();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState<BookSearchResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Você precisa estar logado para solicitar livros");
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchBooks(searchQuery);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleBookSelect = (book: BookSearchResult) => {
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

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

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
            
            {!isComplete && (
              <Alert className="mb-8 border-amber-500/30 bg-amber-500/5">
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
                {/* Search Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite o título, autor ou ISBN do livro..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                  <Button onClick={handleSearch} disabled={loading || !searchQuery.trim() || !isComplete}>
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {/* Error Display */}
                {error && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {/* Search Results */}
                {books.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-4">Resultados da busca ({books.length})</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {books.map((book) => (
                        <BookSearchCard
                          key={book.id}
                          book={book}
                          onSelect={handleBookSelect}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* No Results */}
                {!loading && searchQuery && books.length === 0 && !error && (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      Nenhum livro encontrado para "{searchQuery}". Tente uma busca diferente.
                    </p>
                  </div>
                )}

                {/* Initial State */}
                {!searchQuery && books.length === 0 && (
                  <div className="text-center py-12">
                    <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-semibold mb-2">Encontre seu livro</h3>
                    <p className="text-muted-foreground mb-6">
                      Use a busca acima para encontrar o livro que você precisa
                    </p>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>• Busque por título, autor ou ISBN</p>
                      <p>• Visualize informações detalhadas</p>
                      <p>• Solicite com uma justificativa</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>

      {/* Book Request Modal */}
      <BookRequestModal
        book={selectedBook}
        isOpen={isModalOpen}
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