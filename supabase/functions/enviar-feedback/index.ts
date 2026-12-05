import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 5 * 1024 * 1024;
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);
  try {
    const form = await req.formData();
    const nome = String(form.get("nome") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const comentario = String(form.get("comentario") ?? "").trim();
    const foto = form.get("foto");
    if (nome.length < 2 || nome.length > 100) return json({ error: "Nome inválido" }, 400);
    if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "E-mail inválido" }, 400);
    if (comentario.length < 5 || comentario.length > 2000) return json({ error: "Comentário inválido" }, 400);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const id = crypto.randomUUID();
    let foto_path: string | null = null;
    if (foto instanceof File && foto.size > 0) {
      const ext = TIPOS[foto.type];
      if (!ext) return json({ error: "Use JPG, PNG ou WEBP" }, 400);
      if (foto.size > MAX) return json({ error: "Imagem acima de 5 MB" }, 400);
      foto_path = `${id}.${ext}`;
      const { error } = await admin.storage.from("feedback-fotos").upload(foto_path, foto, { contentType: foto.type });
      if (error) throw error;
    }
    const { error } = await admin.from("feedbacks").insert({ id, nome, email, comentario, foto_path });
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "Não foi possível enviar" }, 500);
  }
});
