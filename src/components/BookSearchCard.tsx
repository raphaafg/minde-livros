import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Calendar, Building2 } from "lucide-react";
import type { BookSearchResult } from "@/hooks/useGoogleBooks";

interface BookSearchCardProps {
  book: BookSearchResult;
  onSelect: (book: BookSearchResult) => void;
  disabled?: boolean;
}

export function BookSearchCard({ book, onSelect, disabled }: BookSearchCardProps) {
  const formatAuthors = (authors?: string[]) => {
    if (!authors || authors.length === 0) return "Autor não informado";
    return authors.join(", ");
  };

  const formatYear = (publishedDate?: string) => {
    if (!publishedDate) return null;
    return new Date(publishedDate).getFullYear();
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex gap-4">
          <div className="flex-shrink-0">
            {book.thumbnail ? (
              <img
                src={book.thumbnail}
                alt={`Capa do livro ${book.title}`}
                className="w-16 h-20 object-cover rounded border"
              />
            ) : (
              <div className="w-16 h-20 bg-muted rounded border flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm line-clamp-2 mb-1">
              {book.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-2">
              {formatAuthors(book.authors)}
            </p>
            <div className="flex flex-wrap gap-2">
              {book.publisher && (
                <Badge variant="secondary" className="text-xs">
                  <Building2 className="w-3 h-3 mr-1" />
                  {book.publisher}
                </Badge>
              )}
              {formatYear(book.publishedDate) && (
                <Badge variant="outline" className="text-xs">
                  <Calendar className="w-3 h-3 mr-1" />
                  {formatYear(book.publishedDate)}
                </Badge>
              )}
              {book.isbn && (
                <Badge variant="outline" className="text-xs">
                  ISBN: {book.isbn}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {book.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {book.description.replace(/<[^>]*>/g, '')}
          </p>
        )}
        <Button
          onClick={() => onSelect(book)}
          disabled={disabled}
          className="w-full"
          size="sm"
        >
          Solicitar este livro
        </Button>
      </CardContent>
    </Card>
  );
}