-- Fix the search path issue for the existing function
CREATE OR REPLACE FUNCTION public.check_monthly_request_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Verificar se o usuário já fez uma solicitação este mês
  IF EXISTS (
    SELECT 1 FROM public.solicitacoes 
    WHERE consumidor_id = NEW.consumidor_id 
    AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())
    AND status != 'cancelada'
  ) THEN
    RAISE EXCEPTION 'Você só pode solicitar um livro por mês';
  END IF;
  
  RETURN NEW;
END;
$function$;