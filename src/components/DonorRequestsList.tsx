import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DonorRequestCard } from "./DonorRequestCard";
import { HandHeart, Inbox } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { RequestGridSkeleton } from "@/components/common/skeletons";
import { StaggerItem } from "@/components/common/Stagger";
import type { Tables } from "@/integrations/supabase/types";

type Solicitacao = Tables<"solicitacoes">;

export function DonorRequestsList({
  userId,
  canAccept = true,
}: {
  userId: string;
  canAccept?: boolean;
}) {
  const [pendentes, setPendentes] = useState<Solicitacao[]>([]);
  const [minhas, setMinhas] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  /** `silent` mantém a lista na tela quando o recarregamento vem de uma ação. */
  const fetchRequests = async ({ silent = false }: { silent?: boolean } = {}) => {
    if (!silent) setLoading(true);
    setError(null);

    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('user_id', userId)
        .single();

      if (profileError) throw profileError;

      const userIsAdmin = profile?.is_admin === true;
      setIsAdmin(userIsAdmin);

      const { data: pendentesData, error: pendentesError } = await supabase
        .from('solicitacoes')
        .select('*')
        .eq('status', 'pendente')
        .order('created_at', { ascending: false });

      if (pendentesError) throw pendentesError;

      let minhasQuery = supabase
        .from('solicitacoes')
        .select('*')
        .order('created_at', { ascending: false });

      if (!userIsAdmin) {
        minhasQuery = minhasQuery.eq('doador_id', userId);
      } else {
        minhasQuery = minhasQuery.neq('status', 'pendente');
      }

      const { data: minhasData, error: minhasError } = await minhasQuery;
      if (minhasError) throw minhasError;

      setPendentes(pendentesData || []);
      setMinhas(minhasData || []);
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível carregar as solicitações."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [userId]);

  const refresh = () => fetchRequests({ silent: true });

  if (loading) {
    return <RequestGridSkeleton count={6} columns={3} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Não foi possível carregar as solicitações"
        description={error}
        onRetry={() => fetchRequests()}
      />
    );
  }

  return (
    <Tabs defaultValue="pendentes" className="w-full">
      <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
        <TabsTrigger value="pendentes">
          Disponíveis ({pendentes.length})
        </TabsTrigger>
        <TabsTrigger value="minhas">
          Minhas Doações ({minhas.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pendentes" className="space-y-4">
        {pendentes.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Nenhuma solicitação disponível agora"
            description="Todos os pedidos abertos já foram atendidos. Volte mais tarde para ver novos."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pendentes.map((solicitacao, index) => (
              <StaggerItem key={solicitacao.id} index={index}>
                <DonorRequestCard
                  solicitacao={solicitacao}
                  onUpdate={refresh}
                  showActions={true}
                  canAccept={canAccept}
                />
              </StaggerItem>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="minhas" className="space-y-4">
        {minhas.length === 0 ? (
          <EmptyState
            icon={HandHeart}
            title={isAdmin ? "Nenhuma doação em andamento" : "Você ainda não aceitou nenhuma doação"}
            description={
              isAdmin
                ? undefined
                : "Na aba Disponíveis você vê os pedidos abertos e escolhe qual atender."
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {minhas.map((solicitacao, index) => (
              <StaggerItem key={solicitacao.id} index={index}>
                <DonorRequestCard
                  solicitacao={solicitacao}
                  onUpdate={refresh}
                  showActions={true}
                  isAdmin={isAdmin}
                />
              </StaggerItem>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
