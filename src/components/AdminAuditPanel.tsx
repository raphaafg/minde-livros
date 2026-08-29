import { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import {
  EVENTOS_AUDITORIA,
  fetchAuditoriaAdmin,
  labelEventoAuditoria,
  type AuditEntry,
} from "@/services/admin";
import { ClipboardList, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const PAGE_SIZE = 50;

export function AdminAuditPanel() {
  const { toast } = useToast();
  const [eventos, setEventos] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filtroEvento, setFiltroEvento] = useState<string>("todos");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchAuditoriaAdmin(
        offset,
        PAGE_SIZE,
        filtroEvento === "todos" ? undefined : filtroEvento
      );
      setEventos(result.eventos);
      setTotal(result.total);
    } catch (error) {
      toast({
        title: "Erro ao carregar auditoria",
        description: getErrorMessage(error, "Não foi possível listar eventos."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [offset, filtroEvento, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-end">
        <div className="space-y-1 min-w-[200px]">
          <Label htmlFor="filtro-evento">Filtrar por evento</Label>
          <Select
            value={filtroEvento}
            onValueChange={(v) => {
              setOffset(0);
              setFiltroEvento(v);
            }}
          >
            <SelectTrigger id="filtro-evento">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os eventos</SelectItem>
              {EVENTOS_AUDITORIA.map((e) => (
                <SelectItem key={e} value={e}>
                  {labelEventoAuditoria(e)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading && eventos.length === 0 ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : eventos.length === 0 ? (
        <p className="text-muted-foreground text-center py-8 flex flex-col items-center gap-2">
          <ClipboardList className="h-8 w-8" />
          Nenhum evento registrado ainda.
        </p>
      ) : (
        <div className="space-y-2">
          {eventos.map((ev) => (
            <Card key={ev.id}>
              <CardContent className="py-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium">{labelEventoAuditoria(ev.evento)}</span>
                  <span className="text-muted-foreground text-xs">
                    {format(new Date(ev.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1">
                  Ator: {ev.ator_nome || ev.ator_email || ev.ator_id || "—"}
                  {" · "}
                  Alvo: {ev.alvo_tipo}/{ev.alvo_id.slice(0, 8)}…
                </p>
                {ev.payload && Object.keys(ev.payload).length > 0 && (
                  <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-x-auto">
                    {JSON.stringify(ev.payload, null, 2)}
                  </pre>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className="flex justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0 || loading}
            onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
          >
            Anterior
          </Button>
          <span className="text-sm text-muted-foreground self-center">
            {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} de {total}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={offset + PAGE_SIZE >= total || loading}
            onClick={() => setOffset(offset + PAGE_SIZE)}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}
