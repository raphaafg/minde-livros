import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  complemento?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { cep } = await req.json();

    if (!cep || typeof cep !== "string") {
      return new Response(
        JSON.stringify({ error: "Informe um CEP" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      return new Response(
        JSON.stringify({ error: "CEP deve ter 8 dígitos" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const url = `https://viacep.com.br/ws/${digits}/json/`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Não foi possível consultar o CEP. Tente novamente." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = (await response.json()) as ViaCepResponse;

    if (data.erro) {
      return new Response(
        JSON.stringify({ error: "CEP não encontrado" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!data.logradouro?.trim() || !data.localidade?.trim() || !data.uf?.trim()) {
      return new Response(
        JSON.stringify({ error: "CEP incompleto na base dos Correios" }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        cep: digits,
        logradouro: data.logradouro.trim(),
        bairro: (data.bairro ?? "").trim(),
        cidade: data.localidade.trim(),
        estado: data.uf.trim().toUpperCase(),
        complemento: data.complemento?.trim() || undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "A consulta demorou demais. Tente novamente."
        : "Erro ao consultar CEP";

    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
