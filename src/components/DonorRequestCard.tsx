import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
import { BookOpen, User, Calendar, MapPin, Phone, Package, Truck } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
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
import { formatEndereco, parseEndereco } from "@/types/perfil";

interface DonorRequestCardProps {
  solicitacao: Solicitacao;
  onUpdate: () => void;
  showActions?: boolean;
  isAdmin?: boolean;
  canAccept?: boolean;
}

export function DonorRequestCard({
  solicitacao,
  onUpdate,
  showActions = true,
  isAdmin = false,
  canAccept = true,
}: DonorRequestCardProps) {
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [codigoRastreio, setCodigoRastreio] = useState("");
  const [meioEnvio, setMeioEnvio] = useState<MeioEnvio>("correios");
  const [observacaoEnvio, setObservacaoEnvio] = useState("");
  const [dadosEntrega, setDadosEntrega] = useState<DadosEntrega | null>(null);
  const { toast } = useToast();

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
        description: getErrorMessage(error, errorFallback),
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
    setLoading(true);
    try {
      const { error } = await cancelarSolicitacao(solicitacao.id);
      if (error) throw error;
      toast({ title: "Solicitação cancelada", description: "Cancelamento realizado." });
      onUpdate();
    } catch (error) {
      toast({
        title: "Erro ao cancelar",
        description: getErrorMessage(error, "Não foi possível cancelar."),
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
      toast({
        title: "Dados de envio inválidos",
        description: validation.message,
        variant: "destructive",
      });
      return;
    }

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
        : `Rastreio: ${validation.codigo}`,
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
        description: getErrorMessage(error, "Não foi possível enviar a avaliação."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary shrink-0" />
            {solicitacao.livro_titulo}
          </CardTitle>
          <RequestStatusBadge status={solicitacao.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          {solicitacao.livro_capa_url && (
            <img
              src={solicitacao.livro_capa_url}
              alt={solicitacao.livro_titulo}
              className="w-20 h-28 object-cover rounded"
            />
          )}
          <div className="flex-1 space-y-2">
            {solicitacao.livro_autor && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" />
                {solicitacao.livro_autor}
              </p>
            )}
            {solicitacao.livro_isbn && (
              <p className="text-sm text-muted-foreground">ISBN: {solicitacao.livro_isbn}</p>
            )}
          </div>
        </div>

        <div className="pt-2 border-t">
          <p className="text-sm font-medium mb-1">Justificativa:</p>
          <p className="text-sm text-muted-foreground">{solicitacao.justificativa}</p>
        </div>

        {mostrarEntrega && dadosEntrega && (
          <div className="pt-2 border-t space-y-2">
            <p className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Dados para entrega
            </p>
            <p className="text-sm">{dadosEntrega.nome_completo ?? "Nome não informado"}</p>
            {dadosEntrega.telefone && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {dadosEntrega.telefone}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              {formatEndereco(parseEndereco(dadosEntrega.endereco))}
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
                Rastreio: <span className="font-mono">{solicitacao.codigo_rastreio}</span>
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
            {solicitacao.comentario_doador && ` — "${solicitacao.comentario_doador}"`}
          </p>
        )}
      </CardContent>

      {showActions && solicitacao.status === "pendente" && (
        <CardFooter className="flex-col gap-2">
          {!canAccept && (
            <p className="text-sm text-amber-600 text-center w-full">
              Complete seu perfil para aceitar esta doação.
            </p>
          )}
          <Button
            onClick={handleAccept}
            disabled={loading || !canAccept}
            variant="donate"
            className="w-full"
          >
            {loading ? "Aceitando..." : "Aceitar Doação"}
          </Button>
        </CardFooter>
      )}

      {showActions && solicitacao.status === "aceita" && (
        <CardFooter>
          <Button onClick={handleRegistrarCompra} disabled={loading} className="w-full">
            <Package className="h-4 w-4 mr-2" />
            {loading ? "Registrando..." : "Registrar compra"}
          </Button>
        </CardFooter>
      )}

      {showActions && solicitacao.status === "comprada" && (
        <CardFooter className="flex-col gap-3">
          <div className="w-full space-y-2">
            <Label htmlFor={`meio-${solicitacao.id}`}>Como o livro será enviado?</Label>
            <Select value={meioEnvio} onValueChange={(v) => setMeioEnvio(v as MeioEnvio)}>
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
              <Input
                id={`rastreio-${solicitacao.id}`}
                placeholder={
                  meioEnvio === "correios" ? "Ex: AA123456789BR" : "Código da transportadora"
                }
                value={codigoRastreio}
                onChange={(e) => setCodigoRastreio(e.target.value)}
              />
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
              <Textarea
                id={`obs-${solicitacao.id}`}
                placeholder="Ex: Entrega combinada pessoalmente no campus..."
                value={observacaoEnvio}
                onChange={(e) => setObservacaoEnvio(e.target.value)}
                className="min-h-[80px]"
              />
            </div>
          )}

          {meioEnvio !== "entrega_direta" && (
            <div className="w-full space-y-2">
              <Label htmlFor={`obs-opt-${solicitacao.id}`}>Observação (opcional)</Label>
              <Input
                id={`obs-opt-${solicitacao.id}`}
                placeholder="Link de rastreio, transportadora..."
                value={observacaoEnvio}
                onChange={(e) => setObservacaoEnvio(e.target.value)}
              />
            </div>
          )}

          <Button onClick={handleRegistrarEnvio} disabled={loading} className="w-full">
            <Truck className="h-4 w-4 mr-2" />
            {loading ? "Registrando..." : "Registrar envio"}
          </Button>
        </CardFooter>
      )}

      {showActions &&
        isAdmin &&
        solicitacao.status !== "pendente" &&
        solicitacao.status !== "cancelada" &&
        solicitacao.status !== "entregue" && (
          <CardFooter>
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

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar esta solicitação?</AlertDialogTitle>
            <AlertDialogDescription>
              A solicitação de &quot;{solicitacao.livro_titulo}&quot; será cancelada.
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
    </Card>
  );
}
