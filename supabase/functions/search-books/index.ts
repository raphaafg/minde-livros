import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface GoogleBookItem {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publishedDate?: string;
    publisher?: string;
    industryIdentifiers?: { type: string; identifier: string }[];
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    description?: string;
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { query } = await req.json();

    if (!query || typeof query !== "string" || !query.trim()) {
      return new Response(
        JSON.stringify({ error: "Informe um termo de busca" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const apiKey = Deno.env.get("GOOGLE_BOOKS_API_KEY");
    const params = new URLSearchParams({
      q: query.trim(),
      maxResults: "10",
      printType: "books",
      langRestrict: "pt",
    });

    if (apiKey) {
      params.set("key", apiKey);
    }

    const url = `https://www.googleapis.com/books/v1/volumes?${params.toString()}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

    if (response.status === 429) {
      return new Response(
        JSON.stringify({
          error: "Limite de buscas atingido. Tente novamente em alguns minutos.",
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!response.ok) {
      const googleBody = await response.json().catch(() => null) as
        | { error?: { message?: string; status?: string } }
        | null;

      let message = "Erro ao buscar livros";

      if (response.status === 403) {
        message =
          "Google Books recusou a API key. Ative a Books API no Google Cloud e remova restrições de referrer/IP na chave (Edge Functions rodam nos servidores Supabase).";
      } else if (response.status === 400) {
        message = "Requisição inválida para o Google Books.";
      } else if (googleBody?.error?.message) {
        message = googleBody.error.message;
      }

      return new Response(JSON.stringify({ error: message }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const books =
      data.items?.map((item: GoogleBookItem) => {
        const isbn = item.volumeInfo.industryIdentifiers?.find(
          (id) => id.type === "ISBN_13" || id.type === "ISBN_10"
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
      }) ?? [];

    return new Response(JSON.stringify({ books }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "A busca demorou demais. Tente novamente."
        : "Erro ao buscar livros";

    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
