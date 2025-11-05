import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DonorRequestCard } from "./DonorRequestCard";
import { AlertCircle } from "lucide-react";

export function DonorRequestsList({ userId }: { userId: string }) {
  const [pendentes, setPendentes] = useState<any[]>([]);
  const [minhas, setMinhas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      // Solicitações pendentes disponíveis
      const { data: pendentesData } = await supabase
        .from('solicitacoes')
        .select('*')
        .eq('status', 'pendente')
        .order('created_at', { ascending: false });

      // Minhas doações (aceitas ou em andamento)
      const { data: minhasData } = await supabase
        .from('solicitacoes')
        .select('*')
        .eq('doador_id', userId)
        .order('created_at', { ascending: false });

      setPendentes(pendentesData || []);
      setMinhas(minhasData || []);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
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
              Você ainda não aceitou nenhuma doação.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Veja as solicitações disponíveis e comece a ajudar!
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {minhas.map((solicitacao) => (
              <DonorRequestCard
                key={solicitacao.id}
                solicitacao={solicitacao}
                onUpdate={fetchRequests}
                showActions={false}
              />
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
