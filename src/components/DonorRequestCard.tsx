import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { interactiveCardClassName } from "@/lib/card-styles";
import { BookCover } from "@/components/common/BookCover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { validateEnvio, MEIO_ENVIO_LABELS, type MeioEnvio } from "@/lib/tracking";
import { Calendar, MapPin, Phone, Package, Truck } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FieldMessage } from "@/components/common/FieldMessage";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { RatingForm } from "@/components/RatingForm";
import {
  aceitarSolicitacao,
  cancelarSolicitacao,
  obterDadosEntrega,
  registrarAvaliacao,
  registrarCompra,
  registrarEnvio,
  type Solicitacao,
} from "@/services/solicitacoes";
import type { DadosEntrega } from "@/types/solicitacao";
import { ProtectedAddress, ProtectedField, ProtectedInput } from "@/components/privacy/ProtectedField";
import { usePrivacy } from "@/hooks/usePrivacy";
import type { FaseTimeline } from "@/lib/solicitacao-timeline";
import type { ParticipanteResumo } from "@/services/admin";

interface DonorRequestCardProps {
  solicitacao: Solicitacao;
  onUpdate: () => void;
  showActions?: boolean;
  isAdmin?: boolean;
  canAccept?: boolean;
  adminMeta?: {
    consumidor?: ParticipanteResumo;
    doador?: ParticipanteResumo | null;
    timeline?: FaseTimeline[];
  };
}

export function DonorRequestCard({
  solicitacao,
  onUpdate,
  showActions = true,
  isAdmin = false,
  canAccept = true,
  adminMeta,
}: DonorRequestCardProps) {
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelMotivo, setCancelMotivo] = useState("");
  const [codigoRastreio, setCodigoRastreio] = useState("");
  const [meioEnvio, setMeioEnvio] = useState<MeioEnvio>("correios");
  const [observacaoEnvio, setObservacaoEnvio] = useState("");
  const [envioError, setEnvioError] = useState<string | null>(null);
  const [dadosEntrega, setDadosEntrega] = useState<DadosEntrega | null>(null);
  const { toast } = useToast();
  const privacy = usePrivacy();

  const mostrarEntrega = ["aceita", "comprada", "enviada", "entregue"].includes(
    solicitacao.status
  );

  useEffect(() => {
    if (!mostrarEntrega || solicitacao.status === "pendente") return;

    obterDadosEntrega(solicitacao.id)
      .then(setDadosEntrega)
      .catch(() => setDadosEntrega(null));
  }, [solicitacao.id, solicitacao.status, mostrarEntrega]);

  const runAction = async (
    action: () => Promise<{ error: unknown }>,
    successTitle: string,
    successDescription: string,
    errorFallback: string
  ) => {
    setLoading(true);
    try {
      const { error } = await action();
      if (error) throw error;
      toast({ title: successTitle, description: successDescription });
      onUpdate();
    } catch (error) {
      toast({
        title: "Erro",
        description: privacy.enabled ? errorFallback : getErrorMessage(error, errorFallback),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = () =>
    runAction(
      () => aceitarSolicitacao(solicitacao.id),
      "Solicitação aceita!",
      "Agora você pode comprar e enviar o livro.",
      "Não foi possível aceitar a solicitação."
    );

  const handleCancel = async () => {
    if (isAdmin && cancelMotivo.trim().length < 10) {
      toast({
        title: "Motivo obrigatório",
        description: "Informe o motivo do cancelamento (mínimo 10 caracteres).",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await cancelarSolicitacao(
        solicitacao.id,
        isAdmin ? cancelMotivo.trim() : null
      );
      if (error) throw error;
      toast({ title: "Solicitação cancelada", description: "Cancelamento realizado." });
      setCancelMotivo("");
      onUpdate();
    } catch (error) {
      toast({
        title: "Erro ao cancelar",
        description: privacy.enabled ? "Não foi possível cancelar." : getErrorMessage(error, "Não foi possível cancelar."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setConfirmOpen(false);
    }
  };

  const handleRegistrarCompra = () =>
    runAction(
      () => registrarCompra(solicitacao.id),
      "Compra registrada!",
      "Informe o código de rastreio quando enviar o livro.",
      "Não foi possível registrar a compra."
    );

  const handleRegistrarEnvio = () => {
    const validation = validateEnvio(meioEnvio, codigoRastreio, observacaoEnvio);
    if (!validation.valid) {
      setEnvioError(validation.message);
      return;
    }
    setEnvioError(null);

    runAction(
      () =>
        registrarEnvio(
          solicitacao.id,
          meioEnvio,
          validation.codigo,
          validation.observacao
        ),
      "Envio registrado!",
      meioEnvio === "entrega_direta"
        ? "Entrega direta registrada."
        : privacy.enabled ? "Envio registrado." : `Rastreio: ${validation.codigo}`,
      "Não foi possível registrar o envio."
    );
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
        description: privacy.enabled ? "Não foi possível enviar a avaliação." : getErrorMessage(error, "Não foi possível enviar a avaliação."),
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

        {adminMeta && (
          <div className="pt-2 border-t space-y-2">
            <p className="text-sm font-medium">Participantes</p>
            <p className="text-sm text-muted-foreground">
              Consumidor:{" "}
              <span className="text-foreground">
                <ProtectedField value={adminMeta.consumidor?.nome_completo || "—"} kind="name" /> (
                <ProtectedField value={adminMeta.consumidor?.email || solicitacao.consumidor_id.slice(0, 8)} kind="email" />)
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              Doador:{" "}
              <span className="text-foreground">
                {adminMeta.doador ? <><ProtectedField value={adminMeta.doador.nome_completo || "—"} kind="name" /> (<ProtectedField value={adminMeta.doador.email} kind="email" />)</> : "—"}
              </span>
            </p>
            {adminMeta.timeline && adminMeta.timeline.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {adminMeta.timeline.map((f) => (
                  <span
                    key={f.fase}
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${
                      f.emAndamento ? "border-primary text-primary" : ""
                    }`}
                  >
                    {f.fase}: {f.dias}d{f.emAndamento ? " · agora" : ""}
                  </span>
                ))}
              </div>
            )}
            {solicitacao.cancelamento_motivo && (
              <p className="text-xs text-destructive">
                Motivo cancelamento: <ProtectedField value={solicitacao.cancelamento_motivo} />
              </p>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-sm leading-relaxed text-muted-foreground"><ProtectedField value={solicitacao.justificativa} /></p>
        </div>

        {mostrarEntrega && dadosEntrega && (
          <div className="pt-2 border-t space-y-2">
            <p className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Dados para entrega
            </p>
            <p className="text-sm"><ProtectedField value={dadosEntrega.nome_completo ?? "Nome não informado"} kind="name" /></p>
            {dadosEntrega.telefone && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <ProtectedField value={dadosEntrega.telefone} kind="phone" />
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              <ProtectedAddress value={dadosEntrega.endereco} />
            </p>
          </div>
        )}

        {(solicitacao.codigo_rastreio || solicitacao.observacao_envio) && (
          <div className="text-sm space-y-1">
            {solicitacao.meio_envio && (
              <p className="text-muted-foreground">
                Envio: {MEIO_ENVIO_LABELS[solicitacao.meio_envio as MeioEnvio] ?? solicitacao.meio_envio}
              </p>
            )}
            {solicitacao.codigo_rastreio && (
              <p className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Rastreio: <ProtectedField className="font-mono" value={solicitacao.codigo_rastreio} kind="tracking" />
              </p>
            )}
            {solicitacao.observacao_envio && (
              <p className="text-muted-foreground"><ProtectedField value={solicitacao.observacao_envio} /></p>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          Solicitado em{" "}
          {format(new Date(solicitacao.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>

        {showActions &&
          solicitacao.status === "entregue" &&
          solicitacao.avaliacao_doador == null && (
            <RatingForm
              dataEntrega={solicitacao.data_entrega}
              onSubmit={handleAvaliacao}
              loading={loading}
              label="Avaliar consumidor"
            />
          )}

        {solicitacao.avaliacao_doador != null && (
          <p className="text-sm text-muted-foreground">
            Sua avaliação: {solicitacao.avaliacao_doador}/5
            {solicitacao.comentario_doador && <> — &quot;<ProtectedField value={solicitacao.comentario_doador} />&quot;</>}
          </p>
        )}
      </CardContent>

      {showActions && solicitacao.status === "pendente" && (
        <CardFooter className="flex-col gap-2 px-5">
          {!canAccept && (
            <p className="text-sm text-warning text-center w-full">
              Complete seu perfil para aceitar esta doação.
            </p>
          )}
          <Button
            onClick={handleAccept}
            disabled={!canAccept}
            isLoading={loading}
            variant="donate"
            className="w-full"
          >
            Aceitar Doação
          </Button>
        </CardFooter>
      )}

      {showActions && solicitacao.status === "aceita" && (
        <CardFooter className="px-5">
          <Button onClick={handleRegistrarCompra} isLoading={loading} className="w-full">
            <Package aria-hidden="true" />
            Registrar compra
          </Button>
        </CardFooter>
      )}

      {showActions && solicitacao.status === "comprada" && (
        <CardFooter className="flex-col gap-3 px-5">
          <form
            className="flex w-full flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              handleRegistrarEnvio();
            }}
          >
          <div className="w-full space-y-2">
            <Label htmlFor={`meio-${solicitacao.id}`}>Como o livro será enviado?</Label>
            <Select
              value={meioEnvio}
              onValueChange={(v) => {
                setMeioEnvio(v as MeioEnvio);
                setEnvioError(null);
              }}
            >
              <SelectTrigger id={`meio-${solicitacao.id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(MEIO_ENVIO_LABELS) as MeioEnvio[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {MEIO_ENVIO_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {meioEnvio !== "entrega_direta" && (
            <div className="w-full space-y-2">
              <Label htmlFor={`rastreio-${solicitacao.id}`}>Código de rastreio</Label>
              <ProtectedInput value={codigoRastreio} kind="tracking">
              <Input
                id={`rastreio-${solicitacao.id}`}
                placeholder={
                  meioEnvio === "correios" ? "Ex: AA123456789BR" : "Código da transportadora"
                }
                value={codigoRastreio}
                onChange={(e) => setCodigoRastreio(e.target.value)}
              />
              </ProtectedInput>
              <p className="text-xs text-muted-foreground">
                {meioEnvio === "correios"
                  ? "Formato Correios (S10) com dígito verificador."
                  : "Código alfanumérico da transportadora (4–64 caracteres)."}
              </p>
            </div>
          )}

          {meioEnvio === "entrega_direta" && (
            <div className="w-full space-y-2">
              <Label htmlFor={`obs-${solicitacao.id}`}>Como será a entrega?</Label>
              <ProtectedInput value={observacaoEnvio} multiline>
              <Textarea
                id={`obs-${solicitacao.id}`}
                placeholder="Ex: Entrega combinada pessoalmente no campus..."
                value={observacaoEnvio}
                onChange={(e) => setObservacaoEnvio(e.target.value)}
                className="min-h-[80px]"
              />
              </ProtectedInput>
            </div>
          )}

          {meioEnvio !== "entrega_direta" && (
            <div className="w-full space-y-2">
              <Label htmlFor={`obs-opt-${solicitacao.id}`}>Observação (opcional)</Label>
              <ProtectedInput value={observacaoEnvio}>
              <Input
                id={`obs-opt-${solicitacao.id}`}
                placeholder="Link de rastreio, transportadora..."
                value={observacaoEnvio}
                onChange={(e) => setObservacaoEnvio(e.target.value)}
              />
              </ProtectedInput>
            </div>
          )}

          <FieldMessage>{envioError}</FieldMessage>
          <Button type="submit" isLoading={loading} className="w-full">
            <Truck aria-hidden="true" />
            Registrar envio
          </Button>
          </form>
        </CardFooter>
      )}

      {showActions &&
        isAdmin &&
        solicitacao.status !== "pendente" &&
        solicitacao.status !== "cancelada" &&
        solicitacao.status !== "entregue" && (
          <CardFooter className="px-5">
            <Button
              onClick={() => setConfirmOpen(true)}
              disabled={loading}
              variant="destructive"
              className="w-full"
            >
              Cancelar solicitação
            </Button>
          </CardFooter>
        )}

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
          if (!open) setCancelMotivo("");
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar esta solicitação?</AlertDialogTitle>
            <AlertDialogDescription>
              A solicitação de &quot;{solicitacao.livro_titulo}&quot; será cancelada.
              {isAdmin && " Como administrador, informe o motivo abaixo."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {isAdmin && (
            <div className="space-y-2">
              <Label htmlFor={`motivo-cancel-${solicitacao.id}`}>Motivo do cancelamento</Label>
              <ProtectedInput value={cancelMotivo} multiline>
              <Textarea
                id={`motivo-cancel-${solicitacao.id}`}
                value={cancelMotivo}
                onChange={(e) => setCancelMotivo(e.target.value)}
                placeholder="Descreva o motivo (mínimo 10 caracteres)..."
                className="min-h-[80px]"
              />
              </ProtectedInput>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Manter</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleCancel();
              }}
              disabled={loading || (isAdmin && cancelMotivo.trim().length < 10)}
            >
              Sim, cancelar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
