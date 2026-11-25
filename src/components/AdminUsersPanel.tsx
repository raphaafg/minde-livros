import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  bloquearConta,
  desbloquearConta,
  fetchUsuariosAdmin,
  type UsuarioAdmin,
} from "@/services/admin";
import { Ban, CheckCircle, Search, UserX } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ListRowsSkeleton } from "@/components/common/skeletons";
import { StaggerItem } from "@/components/common/Stagger";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ProtectedField, ProtectedInput } from "@/components/privacy/ProtectedField";
import { usePrivacy } from "@/hooks/usePrivacy";

const PAGE_SIZE = 20;

export function AdminUsersPanel() {
  const { toast } = useToast();
  const privacy = usePrivacy();
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [busca, setBusca] = useState("");
  const [buscaInput, setBuscaInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [bloquearTarget, setBloquearTarget] = useState<UsuarioAdmin | null>(null);
  const [motivo, setMotivo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchUsuariosAdmin(offset, PAGE_SIZE, busca || undefined);
      setUsuarios(result.usuarios);
      setTotal(result.total);
    } catch (err) {
      setError(privacy.enabled ? "Não foi possível listar os usuários." : getErrorMessage(err, "Não foi possível listar os usuários."));
    } finally {
      setLoading(false);
    }
  }, [offset, busca, privacy.enabled]);

  useEffect(() => {
    load();
  }, [load]);

  const handleBusca = (e: React.FormEvent) => {
    e.preventDefault();
    setOffset(0);
    setBusca(buscaInput.trim());
  };

  const handleBloquear = async () => {
    if (!bloquearTarget) return;
    setActionLoading(true);
    try {
      const { error } = await bloquearConta(bloquearTarget.user_id, motivo);
      if (error) throw error;
      toast({ title: "Conta bloqueada", description: "O usuário não poderá realizar ações críticas." });
      setBloquearTarget(null);
      setMotivo("");
      load();
    } catch (error) {
      toast({
        title: "Erro ao bloquear",
        description: privacy.enabled ? "Não foi possível bloquear a conta." : getErrorMessage(error, "Não foi possível bloquear a conta."),
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDesbloquear = async (usuario: UsuarioAdmin) => {
    setActionLoading(true);
    try {
      const { error } = await desbloquearConta(usuario.user_id);
      if (error) throw error;
      toast({ title: "Conta desbloqueada" });
      load();
    } catch (error) {
      toast({
        title: "Erro ao desbloquear",
        description: privacy.enabled ? "Não foi possível desbloquear a conta." : getErrorMessage(error, "Não foi possível desbloquear a conta."),
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <form role="search" onSubmit={handleBusca} className="flex gap-2 max-w-md">
        <div className="flex-1">
          <Label htmlFor="busca-usuarios" className="sr-only">
            Buscar usuários
          </Label>
          <ProtectedInput value={buscaInput} kind="email">
          <Input
            id="busca-usuarios"
            type="search"
            placeholder="Buscar por nome ou e-mail..."
            value={buscaInput}
            onChange={(e) => setBuscaInput(e.target.value)}
          />
          </ProtectedInput>
        </div>
        <Button type="submit" variant="secondary" aria-label="Buscar usuários" isLoading={loading}>
          <Search className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>

      {loading && usuarios.length === 0 ? (
        <ListRowsSkeleton count={5} />
      ) : error ? (
        <ErrorState
          title="Não foi possível carregar os usuários"
          description={error}
          onRetry={load}
          isRetrying={loading}
        />
      ) : usuarios.length === 0 ? (
        <EmptyState
          icon={UserX}
          title={busca ? (privacy.enabled ? "Nenhum usuário encontrado" : `Nenhum usuário para "${busca}"`) : "Nenhum usuário cadastrado"}
          description={busca ? "Revise o termo buscado ou limpe o filtro." : undefined}
        />
      ) : (
        <div className="space-y-3">
          {usuarios.map((u, index) => (
            <StaggerItem key={u.user_id} index={index}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex flex-wrap items-center gap-2">
                  <ProtectedField value={u.nome_completo || "Sem nome"} kind="name" />
                  <ProtectedField className="text-sm font-normal text-muted-foreground" value={u.email} kind="email" />
                  {u.is_admin && (
                    <span className="text-xs rounded-full bg-primary/10 text-primary px-2 py-0.5">
                      Admin
                    </span>
                  )}
                  {u.bloqueado_em && (
                    <span className="text-xs rounded-full bg-destructive/10 text-destructive px-2 py-0.5 flex items-center gap-1">
                      <Ban className="h-3 w-3" />
                      Bloqueado
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p className="text-muted-foreground">
                  Tipo: <strong>{u.tipo_usuario}</strong>
                  {" · "}
                  Perfil completo: {u.perfil_completo ? "Sim" : "Não"}
                  {" · "}
                  Cadastro:{" "}
                  {format(new Date(u.created_at), "dd/MM/yyyy", { locale: ptBR })}
                </p>
                {u.bloqueio_motivo && (
                  <p className="text-destructive text-xs">Motivo: <ProtectedField value={u.bloqueio_motivo} /></p>
                )}
                {!u.is_admin && (
                  <div className="pt-2">
                    {u.bloqueado_em ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionLoading}
                        onClick={() => handleDesbloquear(u)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Desbloquear
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={actionLoading}
                        onClick={() => {
                          setBloquearTarget(u);
                          setMotivo("");
                        }}
                      >
                        <UserX className="h-4 w-4 mr-1" />
                        Bloquear conta
                      </Button>
                    )}
                  </div>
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

      <AlertDialog open={!!bloquearTarget} onOpenChange={(o) => !o && setBloquearTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bloquear conta?</AlertDialogTitle>
            <AlertDialogDescription>
              <ProtectedField value={bloquearTarget?.email} kind="email" /> não poderá solicitar livros, aceitar doações ou registrar
              compras/envios.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="motivo-bloqueio">Motivo (obrigatório)</Label>
            <ProtectedInput value={motivo} multiline>
            <Textarea
              id="motivo-bloqueio"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Descreva o motivo do bloqueio (mín. 10 caracteres)..."
              className="min-h-[80px]"
            />
            </ProtectedInput>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionLoading || motivo.trim().length < 10}
              onClick={(e) => {
                e.preventDefault();
                handleBloquear();
              }}
            >
              Bloquear
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
