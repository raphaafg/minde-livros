import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { comentarioAvaliacaoObrigatorio } from "@/services/solicitacoes";
import { ProtectedInput } from "@/components/privacy/ProtectedField";

interface RatingFormProps {
  dataEntrega: string | null;
  onSubmit: (nota: number, comentario: string) => Promise<void>;
  loading?: boolean;
  label?: string;
}

export function RatingForm({
  dataEntrega,
  onSubmit,
  loading = false,
  label = "Avaliar",
}: RatingFormProps) {
  const [nota, setNota] = useState(0);
  const [hover, setHover] = useState(0);
  const [comentario, setComentario] = useState("");
  const comentarioObrigatorio = comentarioAvaliacaoObrigatorio(dataEntrega);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (nota < 1) return;
    await onSubmit(nota, comentario.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex gap-1" role="group" aria-label="Nota de 1 a 5">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setNota(value)}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(0)}
            aria-label={`${value} estrela${value > 1 ? "s" : ""}`}
            aria-pressed={nota === value}
          >
            <Star
              className={cn(
                "h-6 w-6 transition-colors duration-fast",
                (hover || nota) >= value
                  ? "fill-highlight text-highlight"
                  : "text-muted-foreground"
              )}
            />
          </button>
        ))}
      </div>
      <div className="space-y-1">
        <Label htmlFor="comentario-avaliacao">
          Comentário{comentarioObrigatorio ? " (obrigatório)" : " (opcional)"}
        </Label>
        <ProtectedInput value={comentario} multiline>
        <Textarea
          id="comentario-avaliacao"
          placeholder={
            comentarioObrigatorio
              ? "Conte como foi a experiência..."
              : "Deixe um comentário, se quiser..."
          }
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          aria-invalid={comentarioObrigatorio && !comentario.trim() ? true : undefined}
        />
        </ProtectedInput>
        {comentarioObrigatorio && (
          <p className="text-xs text-muted-foreground">
            Após 30 dias da entrega, o comentário passa a ser obrigatório.
          </p>
        )}
      </div>
      <Button
        type="submit"
        disabled={nota < 1 || (comentarioObrigatorio && !comentario.trim())}
        isLoading={loading}
        variant="outline"
        className="w-full"
      >
        Enviar avaliação
      </Button>
    </form>
  );
}
