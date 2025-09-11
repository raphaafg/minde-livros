import { useState } from 'react';

interface GoogleBookItem {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publishedDate?: string;
    publisher?: string;
    industryIdentifiers?: {
      type: string;
      identifier: string;
    }[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    description?: string;
  };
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
      const response = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10&printType=books&langRestrict=pt`
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar livros');
      }

      const data = await response.json();

      const formattedBooks: BookSearchResult[] = data.items?.map((item: GoogleBookItem) => {
        const isbn = item.volumeInfo.industryIdentifiers?.find(
          (id) => id.type === 'ISBN_13' || id.type === 'ISBN_10'
        )?.identifier;

        return {
          id: item.id,
          title: item.volumeInfo.title,
          authors: item.volumeInfo.authors,
          publishedDate: item.volumeInfo.publishedDate,
          publisher: item.volumeInfo.publisher,
          isbn,
          thumbnail: item.volumeInfo.imageLinks?.thumbnail,
          description: item.volumeInfo.description,
        };
      }) || [];

      setBooks(formattedBooks);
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