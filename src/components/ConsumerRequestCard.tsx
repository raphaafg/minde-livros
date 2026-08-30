import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { interactiveCardClassName } from "@/lib/card-styles";
import { BookCover } from "@/components/common/BookCover";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import { Calendar, Truck, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { RatingForm } from "@/components/RatingForm";
import {
  cancelarSolicitacao,
  confirmarRecebimento,
  podeCancelarRn06,
  registrarAvaliacao,
  type Solicitacao,
} from "@/services/solicitacoes";
import { MEIO_ENVIO_LABELS, trackingLink, type MeioEnvio } from "@/lib/tracking";

interface ConsumerRequestCardProps {
  solicitacao: Solicitacao;
  onUpdate: () => void;
}

export function ConsumerRequestCard({ solicitacao, onUpdate }: ConsumerRequestCardProps) {
  const [loading, setLoading] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmReceiveOpen, setConfirmReceiveOpen] = useState(false);
  const { toast } = useToast();

  const podeCancelar =
    solicitacao.status === "pendente" || podeCancelarRn06(solicitacao);

  const handleCancel = async () => {
    setLoading(true);
    try {
      const { error } = await cancelarSolicitacao(solicitacao.id);
      if (error) throw error;
      toast({
        title: "Solicitação cancelada",
        description: "Você pode solicitar outro livro, se ainda estiver no prazo mensal.",
      });
      onUpdate();
    } catch (error) {
      toast({
        title: "Erro ao cancelar",
        description: getErrorMessage(error, "Não foi possível cancelar."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setConfirmCancelOpen(false);
    }
  };

  const handleConfirmarRecebimento = async () => {
    setLoading(true);
    try {
      const { error } = await confirmarRecebimento(solicitacao.id);
      if (error) throw error;
      toast({
        title: "Recebimento confirmado!",
        description: "Obrigado por confirmar. Avalie a doação quando quiser.",
      });
      onUpdate();
    } catch (error) {
      toast({
        title: "Erro ao confirmar",
        description: getErrorMessage(error, "Não foi possível confirmar o recebimento."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setConfirmReceiveOpen(false);
    }
  };

  const handleAvaliacao = async (nota: number, comentario: string) => {
    setLoading(true);
    try {
      const { error } = await registrarAvaliacao(
        solicitacao.id,
        nota,
        comentario || null
      );
      if (error) throw error;
      toast({ title: "Avaliação enviada!", description: "Obrigado pelo feedback." });
      onUpdate();
    } catch (error) {
      toast({
        title: "Erro ao avaliar",
        description: getErrorMessage(error, "Não foi possível enviar a avaliação."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={interactiveCardClassName}>
      <CardHeader className="px-5 pb-3 pt-5">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base font-semibold tracking-tight">
            {solicitacao.livro_titulo}
          </CardTitle>
          <RequestStatusBadge status={solicitacao.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-5">
        <div className="flex gap-4">
          <BookCover src={solicitacao.livro_capa_url} alt="" />
          <div className="min-w-0 flex-1 space-y-1 text-sm text-muted-foreground">
            {solicitacao.livro_autor && <p>{solicitacao.livro_autor}</p>}
            {solicitacao.livro_isbn && <p className="font-mono text-xs">{solicitacao.livro_isbn}</p>}
          </div>
        </div>

        {(solicitacao.status === "enviada" || solicitacao.status === "entregue") &&
          (solicitacao.codigo_rastreio || solicitacao.observacao_envio) && (
          <div className="text-sm space-y-1">
            {solicitacao.meio_envio && (
              <p className="text-muted-foreground">
                Envio: {MEIO_ENVIO_LABELS[solicitacao.meio_envio as MeioEnvio] ?? solicitacao.meio_envio}
              </p>
            )}
            {solicitacao.codigo_rastreio && (
              <p className="flex items-center gap-2 flex-wrap">
                <Truck className="h-4 w-4 text-primary shrink-0" />
                Rastreio:{" "}
                {trackingLink(
                  solicitacao.meio_envio as MeioEnvio,
                  solicitacao.codigo_rastreio
                ) ? (
                  <a
                    href={trackingLink(
                      solicitacao.meio_envio as MeioEnvio,
                      solicitacao.codigo_rastreio
                    )!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono underline hover:text-primary"
                  >
                    {solicitacao.codigo_rastreio}
                  </a>
                ) : (
                  <span className="font-mono">{solicitacao.codigo_rastreio}</span>
                )}
              </p>
            )}
            {solicitacao.observacao_envio && (
              <p className="text-muted-foreground">{solicitacao.observacao_envio}</p>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          Solicitado em{" "}
          {format(new Date(solicitacao.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>

        {solicitacao.status === "aceita" && !podeCancelarRn06(solicitacao) && (
          <p className="text-xs text-muted-foreground">
            Um doador aceitou sua solicitação. O cancelamento ficará disponível após 15 dias
            sem movimentação, se o livro não for enviado.
          </p>
        )}

        {solicitacao.status === "entregue" && solicitacao.avaliacao_consumidor == null && (
          <RatingForm
            dataEntrega={solicitacao.data_entrega}
            onSubmit={handleAvaliacao}
            loading={loading}
            label="Avaliar doador"
          />
        )}

        {solicitacao.avaliacao_consumidor != null && (
          <p className="text-sm text-muted-foreground">
            Sua avaliação: {solicitacao.avaliacao_consumidor}/5
            {solicitacao.comentario_consumidor && ` — "${solicitacao.comentario_consumidor}"`}
          </p>
        )}
      </CardContent>

      {podeCancelar && solicitacao.status !== "cancelada" && solicitacao.status !== "entregue" && (
        <CardFooter className="px-5">
          <Button
            variant="outline"
            onClick={() => setConfirmCancelOpen(true)}
            disabled={loading}
            className="w-full"
          >
            Cancelar solicitação
          </Button>
        </CardFooter>
      )}

      {solicitacao.status === "enviada" && (
        <CardFooter className="px-5">
          <Button
            onClick={() => setConfirmReceiveOpen(true)}
            disabled={loading}
            className="w-full"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Confirmar recebimento
          </Button>
        </CardFooter>
      )}

      <AlertDialog open={confirmCancelOpen} onOpenChange={setConfirmCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar solicitação?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Você poderá solicitar outro livro se ainda
              estiver dentro do limite mensal.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Manter</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleCancel();
              }}
              disabled={loading}
            >
              Sim, cancelar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmReceiveOpen} onOpenChange={setConfirmReceiveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar recebimento?</AlertDialogTitle>
            <AlertDialogDescription>
              Confirme apenas se você já recebeu o livro &quot;{solicitacao.livro_titulo}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Ainda não recebi</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmarRecebimento();
              }}
              disabled={loading}
            >
              Sim, recebi o livro
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
