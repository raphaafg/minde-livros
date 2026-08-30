import { Building2, Calendar } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookCover } from "@/components/common/BookCover";
import { interactiveCardClassName } from "@/lib/card-styles";
import { cn } from "@/lib/utils";
import type { BookSearchResult } from "@/hooks/useGoogleBooks";

interface BookSearchCardProps {
  book: BookSearchResult;
  onSelect: (book: BookSearchResult) => void;
  disabled?: boolean;
}

export function BookSearchCard({ book, onSelect, disabled }: BookSearchCardProps) {
  const authors =
    book.authors && book.authors.length > 0 ? book.authors.join(", ") : "Autor não informado";
  const year = book.publishedDate ? new Date(book.publishedDate).getFullYear() : null;
  const description = book.description?.replace(/<[^>]*>/g, "");

  return (
    <Card className={cn(interactiveCardClassName, "overflow-hidden")}>
      <CardContent className="flex gap-4 p-5">
        <BookCover src={book.thumbnail} alt="" size="sm" />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold leading-snug tracking-tight">{book.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{authors}</p>
          {(book.publisher || year) && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              {book.publisher && (
                <>
                  <Building2 className="size-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{book.publisher}</span>
                </>
              )}
              {book.publisher && year && <span aria-hidden="true">·</span>}
              {year && (
                <>
                  <Calendar className="size-3 shrink-0" aria-hidden="true" />
                  {year}
                </>
              )}
            </p>
          )}
          {book.isbn && (
            <p className="mt-1 font-mono text-xs text-muted-foreground">{book.isbn}</p>
          )}
          {description && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
          <Button
            onClick={() => onSelect(book)}
            disabled={disabled}
            className="mt-3 w-full"
            size="sm"
          >
            Solicitar este livro
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
