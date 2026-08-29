import { Badge } from "@/components/ui/badge";
import {
  STATUS_COLORS,
  STATUS_LABELS,
  type SolicitacaoStatus,
} from "@/types/solicitacao";

interface RequestStatusBadgeProps {
  status: string;
}

export function RequestStatusBadge({ status }: RequestStatusBadgeProps) {
  const key = status as SolicitacaoStatus;
  const label = STATUS_LABELS[key] ?? status;
  const color = STATUS_COLORS[key] ?? STATUS_COLORS.cancelada;

  return <Badge className={color}>{label}</Badge>;
}
