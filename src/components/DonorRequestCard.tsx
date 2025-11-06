import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, User, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DonorRequestCardProps {
  solicitacao: any;
  onUpdate: () => void;
  showActions?: boolean;
  isAdmin?: boolean;
}

export function DonorRequestCard({ solicitacao, onUpdate, showActions = true, isAdmin = false }: DonorRequestCardProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAccept = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('solicitacoes')
        .update({ 
          doador_id: user.id,
          status: 'aceita'
        })
        .eq('id', solicitacao.id);

      if (error) throw error;

      toast({
        title: "Solicitação aceita!",
        description: "Agora você pode comprar e enviar o livro."
      });
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Erro ao aceitar solicitação",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Tem certeza que deseja cancelar esta solicitação?')) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('solicitacoes')
        .update({ status: 'cancelada' })
        .eq('id', solicitacao.id);

      if (error) throw error;

      toast({
        title: "Solicitação cancelada",
        description: "A solicitação foi cancelada com sucesso."
      });
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Erro ao cancelar",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    pendente: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    aceita: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    comprada: "bg-purple-500/10 text-purple-600 border-purple-500/20",
    enviada: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    entregue: "bg-green-500/10 text-green-600 border-green-500/20"
  };

  const statusLabels: Record<string, string> = {
    pendente: "Pendente",
    aceita: "Aceita",
    comprada: "Comprada",
    enviada: "Enviada",
    entregue: "Entregue"
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            {solicitacao.livro_titulo}
          </CardTitle>
          <Badge className={statusColors[solicitacao.status]}>
            {statusLabels[solicitacao.status]}
          </Badge>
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
            {solicitacao.livro_editora && (
              <p className="text-sm text-muted-foreground">
                Editora: {solicitacao.livro_editora}
              </p>
            )}
            {solicitacao.livro_ano_publicacao && (
              <p className="text-sm text-muted-foreground">
                Ano: {solicitacao.livro_ano_publicacao}
              </p>
            )}
            {solicitacao.livro_isbn && (
              <p className="text-sm text-muted-foreground">
                ISBN: {solicitacao.livro_isbn}
              </p>
            )}
          </div>
        </div>
        
        <div className="pt-2 border-t">
          <p className="text-sm font-medium mb-1">Justificativa:</p>
          <p className="text-sm text-muted-foreground">{solicitacao.justificativa}</p>
        </div>

        <p className="text-xs text-muted-foreground flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          Solicitado em {format(new Date(solicitacao.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </CardContent>
      {showActions && solicitacao.status === 'pendente' && (
        <CardFooter>
          <Button 
            onClick={handleAccept} 
            disabled={loading}
            variant="donate"
            className="w-full"
          >
            {loading ? "Aceitando..." : "Aceitar Doação"}
          </Button>
        </CardFooter>
      )}
      {showActions && isAdmin && solicitacao.status !== 'pendente' && solicitacao.status !== 'cancelada' && (
        <CardFooter>
          <Button 
            onClick={handleCancel} 
            disabled={loading}
            variant="destructive"
            className="w-full"
          >
            {loading ? "Cancelando..." : "Cancelar Solicitação"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
