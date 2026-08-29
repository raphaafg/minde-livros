import { useState } from 'react';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

async function extractFunctionErrorMessage(
  fnError: unknown,
  data: unknown
): Promise<string> {
  if (data && typeof data === 'object' && 'error' in data) {
    const message = (data as { error?: unknown }).error;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  if (fnError instanceof FunctionsHttpError) {
    try {
      const body = await fnError.context.json();
      if (body && typeof body === 'object' && 'error' in body) {
        const message = (body as { error?: unknown }).error;
        if (typeof message === 'string' && message.trim()) {
          return message;
        }
      }
    } catch {
      // resposta não-JSON; usa mensagem genérica abaixo
    }
  }

  if (fnError instanceof Error && fnError.message.trim()) {
    return fnError.message;
  }

  return 'Erro ao buscar livros';
}

export interface BookSearchResult {
  id: string;
  title: string;
  authors?: string[];
  publishedDate?: string;
  publisher?: string;
  isbn?: string;
  thumbnail?: string;
  description?: string;
}

export const useGoogleBooks = () => {
  const [books, setBooks] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchBooks = async (query: string) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('search-books', {
        body: { query },
      });

      if (fnError) {
        throw new Error(await extractFunctionErrorMessage(fnError, data));
      }

      if (data && typeof data === 'object' && 'error' in data && data.error) {
        throw new Error(String(data.error));
      }

      setBooks((data?.books as BookSearchResult[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setBooks([]);
    setError(null);
  };

  return {
    books,
    loading,
    error,
    searchBooks,
    clearResults,
  };
};