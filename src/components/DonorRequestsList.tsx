import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DonorRequestCard } from "./DonorRequestCard";
import { AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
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
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();

  const fetchRequests = async () => {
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
    } catch (error) {
      toast({
        title: "Erro ao carregar solicitações",
        description: getErrorMessage(error, "Não foi possível carregar as solicitações."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [userId]);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Carregando solicitações...</div>;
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
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Não há solicitações disponíveis no momento.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendentes.map((solicitacao) => (
              <DonorRequestCard
                key={solicitacao.id}
                solicitacao={solicitacao}
                onUpdate={fetchRequests}
                showActions={true}
                canAccept={canAccept}
              />
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="minhas" className="space-y-4">
        {minhas.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {isAdmin ? 'Não há doações em andamento.' : 'Você ainda não aceitou nenhuma doação.'}
            </p>
            {!isAdmin && (
              <p className="text-sm text-muted-foreground mt-2">
                Veja as solicitações disponíveis e comece a ajudar!
              </p>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {minhas.map((solicitacao) => (
              <DonorRequestCard
                key={solicitacao.id}
                solicitacao={solicitacao}
                onUpdate={fetchRequests}
                showActions={true}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
