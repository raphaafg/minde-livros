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
import { getErrorMessage } from "@/lib/errors";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ListRowsSkeleton } from "@/components/common/skeletons";
import { StaggerItem } from "@/components/common/Stagger";
import {
  EVENTOS_AUDITORIA,
  fetchAuditoriaAdmin,
  labelEventoAuditoria,
  type AuditEntry,
} from "@/services/admin";
import { ClipboardList } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ProtectedField } from "@/components/privacy/ProtectedField";
import { usePrivacy } from "@/hooks/usePrivacy";
import { ProtectedAuditPayload } from "@/components/privacy/ProtectedAuditPayload";

const PAGE_SIZE = 50;

export function AdminAuditPanel() {
  const privacy = usePrivacy();
  const [eventos, setEventos] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filtroEvento, setFiltroEvento] = useState<string>("todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAuditoriaAdmin(
        offset,
        PAGE_SIZE,
        filtroEvento === "todos" ? undefined : filtroEvento
      );
      setEventos(result.eventos);
      setTotal(result.total);
    } catch (err) {
      // A trilha de auditoria é a razão de existir do painel: um toast que some
      // deixaria a lista vazia sem explicar por quê.
      setError(privacy.enabled ? "Não foi possível listar os eventos de auditoria." : getErrorMessage(err, "Não foi possível listar os eventos de auditoria."));
    } finally {
      setLoading(false);
    }
  }, [offset, filtroEvento, privacy.enabled]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-4">
        <div className="w-full min-w-0 space-y-1 sm:w-56">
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
        <ListRowsSkeleton count={6} />
      ) : error ? (
        <ErrorState
          title="Não foi possível carregar a auditoria"
          description={error}
          onRetry={load}
          isRetrying={loading}
        />
      ) : eventos.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nenhum evento registrado"
          description={
            filtroEvento === "todos"
              ? "Ações administrativas e mudanças de status aparecerão aqui."
              : "Nenhum evento desse tipo no período. Tente outro filtro."
          }
        />
      ) : (
        <div className="space-y-2">
          {eventos.map((ev, index) => (
            <StaggerItem key={ev.id} index={index}>
            <Card>
              <CardContent className="py-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium">{labelEventoAuditoria(ev.evento)}</span>
                  <span className="text-muted-foreground text-xs">
                    {format(new Date(ev.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1">
                  Ator: <ProtectedField value={ev.ator_nome || ev.ator_email || ev.ator_id || "—"} kind={ev.ator_nome ? "name" : ev.ator_email ? "email" : "identifier"} />
                  {" · "}
                  Alvo: {ev.alvo_tipo}/<ProtectedField value={`${ev.alvo_id.slice(0, 8)}…`} kind="identifier" />
                </p>
                {ev.payload && Object.keys(ev.payload).length > 0 && (
                  <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-x-auto">
                    <ProtectedAuditPayload value={ev.payload} />
                  </pre>
                )}
              </CardContent>
            </Card>
            </StaggerItem>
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
