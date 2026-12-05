import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Loader2, Heart, ImagePlus, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FieldMessage } from "@/components/common/FieldMessage";
import { PageHeader } from "@/components/common/PageHeader";
import { supabase } from "@/integrations/supabase/client";

const TIPOS = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

interface Errors { nome?: string; email?: string; comentario?: string; foto?: string }

const Feedback = () => {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [comentario, setComentario] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [enviando, setEnviando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const escolherFoto = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!TIPOS.includes(f.type)) { setErrors((p) => ({ ...p, foto: "Use uma imagem JPG, PNG ou WEBP." })); e.target.value = ""; return; }
    if (f.size > MAX_BYTES) { setErrors((p) => ({ ...p, foto: "A imagem deve ter até 5 MB." })); e.target.value = ""; return; }
    setErrors((p) => ({ ...p, foto: undefined }));
    setFoto(f);
    setPreview(URL.createObjectURL(f));
  };

  const removerFoto = () => {
    setFoto(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const n = nome.trim(), em = email.trim(), c = comentario.trim();
    const next: Errors = {};
    if (n.length < 2 || n.length > 100) next.nome = "Informe seu nome.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) || em.length > 255) next.email = "Informe um e-mail válido.";
    if (c.length < 5 || c.length > 2000) next.comentario = "Escreva sua avaliação (5 a 2000 caracteres).";
    setErrors(next);
    if (Object.keys(next).length) return;

    setEnviando(true);
    try {
      const id = crypto.randomUUID();
      let foto_path: string | null = null;
      if (foto) {
        const ext = foto.type.split("/")[1].replace("jpeg", "jpg");
        foto_path = `${id}.${ext}`;
        const { error } = await supabase.storage.from("feedback-fotos").upload(foto_path, foto, { contentType: foto.type });
        if (error) throw error;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any).from("feedbacks").insert({ id, nome: n, email: em, comentario: c, foto_path });
      if (error) throw error;
      toast.success("Obrigado pelo seu feedback!", { description: "Sua avaliação foi enviada com sucesso." });
      setNome(""); setEmail(""); setComentario(""); removerFoto(); setErrors({});
    } catch {
      toast.error("Não foi possível enviar agora. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="conteudo">
        <PageHeader title="Feedback" description="Conte para a gente como foi sua experiência no MINDÊ LIVROS." />
        <section className="py-12 md:py-16">
          <div className="container mx-auto">
            <div className="grid gap-12 lg:grid-cols-2">
              <div className="space-y-6 lg:pt-4">
                <span className="inline-flex size-12 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                  <Heart className="size-6" aria-hidden="true" />
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">Sua opinião importa!</h2>
                <p className="measure text-lg leading-relaxed text-muted-foreground">
                  O seu feedback é fundamental para entendermos o que mais agrada na experiência e identificarmos pontos que precisam de melhorias contínuas.
                </p>
                <p className="measure border-t pt-6 font-medium text-foreground">
                  Muito obrigado por dedicar seu tempo e participar da evolução deste projeto!
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold tracking-tight">Deixe sua avaliação</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="fb-nome">Nome *</Label>
                      <Input id="fb-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} autoComplete="name" aria-invalid={Boolean(errors.nome)} aria-describedby="fb-nome-error" />
                      <FieldMessage id="fb-nome-error">{errors.nome}</FieldMessage>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fb-email">E-mail *</Label>
                      <Input id="fb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby="fb-email-error" />
                      <FieldMessage id="fb-email-error">{errors.email}</FieldMessage>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fb-comentario">Avaliação / Comentário *</Label>
                      <Textarea id="fb-comentario" rows={7} value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={2000} aria-invalid={Boolean(errors.comentario)} aria-describedby="fb-comentario-error" />
                      <FieldMessage id="fb-comentario-error">{errors.comentario}</FieldMessage>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fb-foto">Foto (opcional)</Label>
                      {preview ? (
                        <div className="relative w-fit">
                          <img src={preview} alt="Pré-visualização da foto selecionada" className="max-h-48 rounded-lg border object-cover" />
                          <Button type="button" size="icon" variant="outline" className="absolute right-2 top-2 size-8" onClick={removerFoto} aria-label="Remover foto">
                            <X className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <label htmlFor="fb-foto" className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-sm text-muted-foreground transition-colors hover:bg-muted">
                          <ImagePlus className="size-6" aria-hidden="true" />
                          Clique para anexar (JPG, PNG ou WEBP, até 5 MB)
                        </label>
                      )}
                      <input ref={fileRef} id="fb-foto" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={escolherFoto} />
                      <FieldMessage id="fb-foto-error">{errors.foto}</FieldMessage>
                    </div>
                    <Button type="submit" className="w-full" disabled={enviando}>
                      {enviando ? (<><Loader2 className="size-4 animate-spin" /> Enviando...</>) : "Enviar Feedback"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Feedback;
