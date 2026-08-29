import { z } from "zod";
import { ESTADOS_BR, normalizeCep } from "@/types/perfil";

export const enderecoSchema = z.object({
  logradouro: z.string().trim().min(1, "Informe o logradouro"),
  numero: z.string().trim().min(1, "Informe o número"),
  complemento: z.string().trim().optional(),
  bairro: z.string().trim().min(1, "Informe o bairro"),
  cidade: z.string().trim().min(1, "Informe a cidade"),
  estado: z.enum(ESTADOS_BR, { errorMap: () => ({ message: "Selecione o estado" }) }),
  cep: z
    .string()
    .trim()
    .refine((v) => normalizeCep(v).length === 8, "CEP deve ter 8 dígitos"),
});

export const perfilFormSchema = z.object({
  nome_completo: z.string().trim().min(2, "Informe seu nome completo"),
  telefone: z
    .string()
    .trim()
    .min(10, "Informe um telefone válido")
    .max(20, "Telefone muito longo"),
  endereco: enderecoSchema,
});

export type PerfilFormValues = z.infer<typeof perfilFormSchema>;
