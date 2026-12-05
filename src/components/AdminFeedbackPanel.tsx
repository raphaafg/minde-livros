import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CalendarDays,
  CheckCheck,
  EyeOff,
  Image as ImageIcon,
  Maximize2,
  MessageSquare,
  Search,
  Trash2,
  Undo2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ListRowsSkeleton } from "@/components/common/skeletons";
import { StaggerItem } from "@/components/common/Stagger";
import { ProtectedField, ProtectedInput } from "@/components/privacy/ProtectedField";
import { usePrivacy } from "@/hooks/usePrivacy";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import {
  countFeedbacksAdmin,
  createFeedbackPhotoUrl,
  excluirFeedbackAdmin,
  fetchFeedbacksAdmin,
  setFeedbackLido,
  type FeedbackAdmin,
} from "@/services/admin";

const PAGE_SIZE = 20;
type FotoFilter = "todos" | "com-foto";

export function AdminFeedbackPanel() {
  const { toast } = useToast();
  const privacy = usePrivacy();
  const [feedbacks, setFeedbacks] = useState<FeedbackAdmin[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [total, setTotal] = useState(0);
  const [totalFiltrado, setTotalFiltrado] = useState(0);
  const [offset, setOffset] = useState(0);
  const [busca, setBusca] = useState("");
  const [buscaInput, setBuscaInput] = useState("");
  const [fotoFilter, setFotoFilter] = useState<FotoFilter>("todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [excluirTarget, setExcluirTarget] = useState<FeedbackAdmin | null>(null);
  const [fotoAmpliada, setFotoAmpliada] = useState<FeedbackAdmin | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [result, totalGeral] = await Promise.all([
        fetchFeedbacksAdmin({
          offset,
          limit: PAGE_SIZE,
          busca: busca || undefined,
          somenteComFoto: fotoFilter === "com-foto",
        }),
        countFeedbacksAdmin(),
      ]);
      setFeedbacks(result.feedbacks);
      setTotalFiltrado(result.totalFiltrado);
      setTotal(totalGeral);

      if (privacy.enabled) {
        setPhotoUrls({});
      } else {
        const photos = await Promise.all(
          result.feedbacks
            .filter((feedback) => feedback.foto_path)
            .map(async (feedback) => {
              try {
                const path = feedback.foto_path!;
                return [path, await createFeedbackPhotoUrl(path)] as const;
              } catch {
                return null;
              }
            }),
        );
        setPhotoUrls(Object.fromEntries(photos.filter((photo) => photo !== null)));
      }
    } catch (err) {
      setError(
        privacy.enabled
          ? "Não foi possível listar os feedbacks."
          : getErrorMessage(err, "Não foi possível listar os feedbacks."),
      );
    } finally {
      setLoading(false);
    }
  }, [offset, busca, fotoFilter, privacy.enabled]);

  useEffect(() => {
    load();
  }, [load]);

  const handleBusca = (event: React.FormEvent) => {
    event.preventDefault();
    setOffset(0);
    setBusca(buscaInput.trim());
  };

  const changeFotoFilter = (value: FotoFilter) => {
    setOffset(0);
    setFotoFilter(value);
  };

  const limparFiltros = () => {
    setOffset(0);
    setBusca("");
    setBuscaInput("");
    setFotoFilter("todos");
  };

  const handleLido = async (feedback: FeedbackAdmin) => {
    setActionId(feedback.id);
    try {
      const lido = !feedback.lido;
      const updated = await setFeedbackLido(feedback.id, lido);
      setFeedbacks((current) =>
        current.map((item) => (item.id === feedback.id ? { ...item, ...updated } : item)),
      );
      toast({
        title: lido ? "Feedback marcado como lido" : "Feedback marcado como não lido",
        description: lido ? "A análise foi registrada." : "O feedback voltou para as avaliações pendentes.",
      });
    } catch (err) {
      toast({
        title: "Não foi possível atualizar",
        description: privacy.enabled
          ? "Tente novamente."
          : getErrorMessage(err, "Não foi possível atualizar o estado de leitura."),
        variant: "destructive",
      });
    } finally {
      setActionId(null);
    }
  };

  const handleExcluir = async () => {
    if (!excluirTarget) return;
    setActionId(excluirTarget.id);
    try {
      const result = await excluirFeedbackAdmin(excluirTarget);
      toast({
        title: "Feedback excluído",
        description: result.fotoRemovida
          ? "A avaliação e sua foto foram removidas."
          : "A avaliação foi removida, mas não foi possível excluir a foto anexada.",
        variant: result.fotoRemovida ? "default" : "destructive",
      });
      setExcluirTarget(null);
      setFotoAmpliada((current) => (current?.id === excluirTarget.id ? null : current));
      if (feedbacks.length === 1 && offset > 0) {
        setOffset(Math.max(0, offset - PAGE_SIZE));
      } else {
        await load();
      }
    } catch (err) {
      toast({
        title: "Não foi possível excluir",
        description: privacy.enabled
          ? "Tente novamente."
          : getErrorMessage(err, "O feedback não foi excluído. Tente novamente."),
        variant: "destructive",
      });
    } finally {
      setActionId(null);
    }
  };

  const hasFilters = Boolean(busca) || fotoFilter === "com-foto";
  const selectedPhotoUrl = fotoAmpliada?.foto_path ? photoUrls[fotoAmpliada.foto_path] : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Feedbacks Recebidos</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Acompanhe as avaliações enviadas pela página Feedback.
          </p>
        </div>
        <Badge variant="muted" className="px-3 py-1">
          <MessageSquare className="size-3.5" aria-hidden="true" />
          {total} {total === 1 ? "avaliação" : "avaliações"}
        </Badge>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <form role="search" onSubmit={handleBusca} className="flex w-full max-w-md gap-2">
          <div className="flex-1">
            <Label htmlFor="busca-feedbacks" className="sr-only">
              Buscar feedbacks por nome ou e-mail
            </Label>
            <ProtectedInput value={buscaInput} kind="email">
              <Input
                id="busca-feedbacks"
                type="search"
                placeholder="Buscar por nome ou e-mail..."
                value={buscaInput}
                onChange={(event) => setBuscaInput(event.target.value)}
              />
            </ProtectedInput>
          </div>
          <Button type="submit" variant="secondary" size="icon" aria-label="Buscar feedbacks" isLoading={loading}>
            <Search aria-hidden="true" />
          </Button>
        </form>

        <div className="flex flex-wrap gap-1" aria-label="Filtrar feedbacks por foto">
          <Button
            type="button"
            size="sm"
            variant={fotoFilter === "todos" ? "secondary" : "ghost"}
            aria-pressed={fotoFilter === "todos"}
            onClick={() => changeFotoFilter("todos")}
          >
            Todos
          </Button>
          <Button
            type="button"
            size="sm"
            variant={fotoFilter === "com-foto" ? "secondary" : "ghost"}
            aria-pressed={fotoFilter === "com-foto"}
            onClick={() => changeFotoFilter("com-foto")}
          >
            <ImageIcon aria-hidden="true" />
            Apenas com foto anexada
          </Button>
        </div>
      </div>

      {loading && feedbacks.length === 0 ? (
        <ListRowsSkeleton count={5} />
      ) : error ? (
        <ErrorState
          title="Não foi possível carregar os feedbacks"
          description={error}
          onRetry={load}
          isRetrying={loading}
        />
      ) : feedbacks.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={hasFilters ? "Nenhum feedback encontrado" : "Nenhum feedback recebido até o momento"}
          description={
            hasFilters
              ? "Tente outro nome ou e-mail, ou remova o filtro de fotos."
              : "Quando alguém enviar uma avaliação pela página Feedback, ela aparecerá aqui."
          }
          action={hasFilters ? <Button variant="outline" onClick={limparFiltros}>Limpar filtros</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {feedbacks.map((feedback, index) => {
            const photoUrl = feedback.foto_path ? photoUrls[feedback.foto_path] : null;
            return (
              <StaggerItem key={feedback.id} index={index}>
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <CardTitle className="break-words text-base">
                          <ProtectedField value={feedback.nome} kind="name" />
                        </CardTitle>
                        <p className="mt-1 break-words text-sm text-muted-foreground">
                          <ProtectedField value={feedback.email} kind="email" />
                        </p>
                      </div>
                      <Badge variant={feedback.lido ? "success" : "muted"} className="shrink-0 self-start">
                        {feedback.lido ? <CheckCheck aria-hidden="true" /> : <MessageSquare aria-hidden="true" />}
                        {feedback.lido ? "Lido / Analisado" : "Não lido"}
                      </Badge>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      Enviado em {format(new Date(feedback.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Avaliação / Comentário
                      </p>
                      <ProtectedField
                        value={feedback.comentario}
                        kind="text"
                        className="block whitespace-pre-wrap break-words text-sm leading-relaxed"
                      />
                    </div>

                    {feedback.foto_path && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Foto anexada
                        </p>
                        {privacy.enabled ? (
                          <div
                            className="flex h-28 w-36 flex-col items-center justify-center gap-2 rounded-lg border bg-muted px-3 text-center text-xs text-muted-foreground"
                            role="img"
                            aria-label="Foto ocultada pelo modo privacidade"
                          >
                            <EyeOff className="size-5" aria-hidden="true" />
                            Foto ocultada
                          </div>
                        ) : photoUrl ? (
                          <button
                            type="button"
                            className="group relative block h-28 w-36 overflow-hidden rounded-lg border bg-muted ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            onClick={() => setFotoAmpliada(feedback)}
                            aria-label={`Ampliar foto do feedback de ${feedback.nome}`}
                          >
                            <img
                              src={photoUrl}
                              alt={`Foto anexada ao feedback de ${feedback.nome}`}
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-background/90 px-2 py-1 text-xs font-medium text-foreground">
                              <Maximize2 className="size-3" aria-hidden="true" />
                              Ampliar
                            </span>
                          </button>
                        ) : (
                          <div className="flex h-28 w-36 flex-col items-center justify-center gap-2 rounded-lg border bg-muted px-3 text-center text-xs text-muted-foreground">
                            <ImageIcon className="size-5" aria-hidden="true" />
                            Foto indisponível
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 border-t pt-4">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={actionId !== null}
                        isLoading={actionId === feedback.id && !excluirTarget}
                        onClick={() => handleLido(feedback)}
                      >
                        {feedback.lido ? <Undo2 aria-hidden="true" /> : <CheckCheck aria-hidden="true" />}
                        {feedback.lido ? "Marcar como não lido" : "Marcar como lido"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={actionId !== null}
                        onClick={() => setExcluirTarget(feedback)}
                      >
                        <Trash2 aria-hidden="true" />
                        Excluir
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            );
          })}
        </div>
      )}

      {totalFiltrado > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0 || loading}
            onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
          >
            Anterior
          </Button>
          <span className="self-center text-sm text-muted-foreground">
            {offset + 1}–{Math.min(offset + PAGE_SIZE, totalFiltrado)} de {totalFiltrado}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={offset + PAGE_SIZE >= totalFiltrado || loading}
            onClick={() => setOffset(offset + PAGE_SIZE)}
          >
            Próxima
          </Button>
        </div>
      )}

      <Dialog
        open={Boolean(fotoAmpliada && selectedPhotoUrl && !privacy.enabled)}
        onOpenChange={(open) => !open && setFotoAmpliada(null)}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Foto anexada ao feedback</DialogTitle>
            <DialogDescription>Visualização da imagem enviada com a avaliação.</DialogDescription>
          </DialogHeader>
          {selectedPhotoUrl && (
            <img
              src={selectedPhotoUrl}
              alt="Foto anexada ao feedback em tamanho ampliado"
              className="max-h-[70vh] w-full rounded-lg border bg-muted object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(excluirTarget)} onOpenChange={(open) => !open && !actionId && setExcluirTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este feedback?</AlertDialogTitle>
            <AlertDialogDescription>
              O feedback de <ProtectedField value={excluirTarget?.nome} kind="name" /> será excluído permanentemente
              {excluirTarget?.foto_path ? ", junto com a foto anexada" : ""}. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionId !== null}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionId !== null}
              onClick={(event) => {
                event.preventDefault();
                handleExcluir();
              }}
            >
              {actionId && excluirTarget ? "Excluindo..." : "Excluir feedback"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
