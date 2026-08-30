import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Calendar, Building2, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { toast } from "sonner";
import type { BookSearchResult } from "@/hooks/useGoogleBooks";

interface BookRequestModalProps {
  book: BookSearchResult | null;
  isOpen: boolean;
  profileComplete?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookRequestModal({
  book,
  isOpen,
  profileComplete = true,
  onClose,
  onSuccess,
}: BookRequestModalProps) {
  const { user } = useAuth();
  const [justificativa, setJustificativa] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!book || !user || !justificativa.trim()) return;

    if (!profileComplete) {
      toast.error("Complete seu perfil (nome, telefone e endereço) antes de solicitar.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('solicitacoes').insert({
        consumidor_id: user.id,
        google_books_id: book.id,
        livro_titulo: book.title,
        livro_autor: book.authors?.join(", ") || null,
        livro_isbn: book.isbn || null,
        livro_capa_url: book.thumbnail || null,
        livro_editora: book.publisher || null,
        livro_ano_publicacao: book.publishedDate ? new Date(book.publishedDate).getFullYear() : null,
        justificativa: justificativa.trim(),
        status: 'pendente'
      });

      if (error) throw error;

      toast.success("Solicitação enviada com sucesso!");
      setJustificativa("");
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Erro ao criar solicitação:', error);
      const mensagem = getErrorMessage(error, '');
      if (mensagem.includes('solicitar um livro por mês')) {
        toast.error("Você já solicitou um livro este mês. Aguarde até o próximo mês para fazer uma nova solicitação.");
      } else if (mensagem.includes('Apenas consumidores podem solicitar')) {
        toast.error("Apenas consumidores podem solicitar livros.");
      } else if (mensagem.includes('Complete seu perfil')) {
        toast.error("Complete seu perfil (nome, telefone e endereço) antes de solicitar um livro.");
      } else {
        toast.error("Erro ao enviar solicitação. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatAuthors = (authors?: string[]) => {
    if (!authors || authors.length === 0) return "Autor não informado";
    return authors.join(", ");
  };

  const formatYear = (publishedDate?: string) => {
    if (!publishedDate) return null;
    return new Date(publishedDate).getFullYear();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Solicitar Livro</DialogTitle>
        </DialogHeader>

        {book && (
          <form onSubmit={(e) => { e.preventDefault(); void handleSubmit(); }} className="space-y-6">
            {/* Book Details */}
            <div className="flex gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex-shrink-0">
                {book.thumbnail ? (
                  <img
                    src={book.thumbnail}
                    alt={`Capa do livro ${book.title}`}
                    className="w-20 h-28 object-cover rounded border"
                  />
                ) : (
                  <div className="w-20 h-28 bg-background rounded border flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg mb-2">{book.title}</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {formatAuthors(book.authors)}
                  </div>
                  {book.publisher && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      {book.publisher}
                    </div>
                  )}
                  {formatYear(book.publishedDate) && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {formatYear(book.publishedDate)}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {book.isbn && (
                    <Badge variant="outline" className="text-xs">
                      ISBN: {book.isbn}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Justification */}
            <div className="space-y-2">
              <Label htmlFor="justificativa">
                Por que você precisa deste livro? *
              </Label>
              <Textarea
                id="justificativa"
                placeholder="Explique por que você precisa deste livro. Esta informação ajudará os doadores a entender sua necessidade..."
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
                aria-invalid={!justificativa.trim() ? true : undefined}
                className="min-h-[100px]"
                maxLength={500}
              />
              <div className="text-xs text-muted-foreground text-right">
                {justificativa.length}/500 caracteres
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!justificativa.trim() || !profileComplete}
                isLoading={loading}
              >
                Enviar Solicitação
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}