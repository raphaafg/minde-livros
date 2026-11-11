import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { updateProfile } from "@/services/profiles";
import { perfilFormSchema, type PerfilFormValues } from "@/lib/perfil-schema";
import { ESTADOS_BR, isEnderecoValidado, normalizeCep, parseEndereco } from "@/types/perfil";
import { lookupCep } from "@/services/viacep";
import { getErrorMessage } from "@/lib/errors";
import { toast } from "@/hooks/use-toast";
import { MapPin, AlertCircle, CheckCircle2 } from "lucide-react";
import { FieldMessage } from "@/components/common/FieldMessage";
import { PageHeader } from "@/components/common/PageHeader";
import { FormFieldsSkeleton } from "@/components/common/skeletons";

const Perfil = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile, loading, isComplete, reload } = useProfile(user?.id);
  const [cepValidado, setCepValidado] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);

  const form = useForm<PerfilFormValues>({
    resolver: zodResolver(perfilFormSchema),
    defaultValues: {
      nome_completo: "",
      telefone: "",
      endereco: {
        logradouro: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "SP",
        cep: "",
      },
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!profile) return;
    const endereco = parseEndereco(profile.endereco);
    form.reset({
      nome_completo: profile.nome_completo ?? "",
      telefone: profile.telefone ?? "",
      endereco: {
        logradouro: endereco?.logradouro ?? "",
        numero: endereco?.numero ?? "",
        complemento: endereco?.complemento ?? "",
        bairro: endereco?.bairro ?? "",
        cidade: endereco?.cidade ?? "",
        estado: (endereco?.estado as PerfilFormValues["endereco"]["estado"]) ?? "SP",
        cep: endereco?.cep ?? "",
      },
    });
    setCepValidado(isEnderecoValidado(endereco));
  }, [profile, form]);

  const handleBuscarCep = async () => {
    const cep = form.getValues("endereco.cep");
    if (normalizeCep(cep).length !== 8) {
      toast({
        title: "CEP inválido",
        description: "Informe um CEP com 8 dígitos.",
        variant: "destructive",
      });
      return;
    }

    setCepLoading(true);
    setCepValidado(false);
    try {
      const result = await lookupCep(cep);
      form.setValue("endereco.cep", result.cep);
      form.setValue("endereco.logradouro", result.logradouro);
      form.setValue("endereco.bairro", result.bairro);
      form.setValue("endereco.cidade", result.cidade);
      form.setValue("endereco.estado", result.estado as PerfilFormValues["endereco"]["estado"]);
      if (result.complemento && !form.getValues("endereco.complemento")) {
        form.setValue("endereco.complemento", result.complemento);
      }
      setCepValidado(true);
      toast({ title: "CEP encontrado", description: "Confira o endereço e informe o número." });
    } catch (error) {
      toast({
        title: "CEP não encontrado",
        description: getErrorMessage(error, "Não foi possível validar o CEP."),
        variant: "destructive",
      });
    } finally {
      setCepLoading(false);
    }
  };

  const onSubmit = async (values: PerfilFormValues) => {
    if (!user) return;
    if (!cepValidado) {
      toast({
        title: "Valide o CEP",
        description: "Busque o CEP antes de salvar para confirmar que o endereço existe.",
        variant: "destructive",
      });
      return;
    }
    try {
      await updateProfile(user.id, values as Parameters<typeof updateProfile>[1], {
        enderecoValidadoViaCep: true,
      });
      await reload();
      toast({
        title: "Perfil salvo!",
        description: "Suas informações foram atualizadas.",
      });
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: getErrorMessage(error, "Não foi possível salvar o perfil."),
        variant: "destructive",
      });
    }
  };

  if (!authLoading && !user) return null;

  const isLoading = authLoading || loading;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="conteudo">
        <PageHeader
          containerClassName="max-w-2xl"
          title="Meu perfil"
          description={
            profile?.tipo_usuario === "doador"
              ? "Dados necessários para aceitar e enviar doações."
              : "Dados necessários para solicitar e receber livros."
          }
        />

        <section className="py-12 md:py-16">
          <div className="container mx-auto max-w-2xl">
          {isLoading && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Dados pessoais e entrega
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormFieldsSkeleton count={6} />
              </CardContent>
            </Card>
          )}

          {!isLoading && !isComplete && (
            <Alert className="mb-6 border-warning/30 bg-warning/5">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Perfil incompleto</AlertTitle>
              <AlertDescription>
                Preencha nome, telefone e valide o CEP (ViaCEP) antes de salvar.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && isComplete && (
            <Alert className="mb-6 border-success/30 bg-success/5">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <AlertTitle>Perfil completo</AlertTitle>
              <AlertDescription>
                {profile?.tipo_usuario === "doador"
                  ? "Você pode aceitar doações normalmente."
                  : "Você pode solicitar livros normalmente."}
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Dados pessoais e entrega
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="nome_completo">Nome completo</Label>
                  <Input
                    id="nome_completo"
                    aria-invalid={Boolean(form.formState.errors.nome_completo)}
                    aria-describedby="nome-error"
                    {...form.register("nome_completo")}
                  />
                  <FieldMessage id="nome-error">{form.formState.errors.nome_completo?.message}</FieldMessage>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone</Label>
                  <Input
                    id="telefone"
                    placeholder="(11) 99999-9999"
                    aria-invalid={Boolean(form.formState.errors.telefone)}
                    aria-describedby="telefone-error"
                    {...form.register("telefone")}
                  />
                  <FieldMessage id="telefone-error">{form.formState.errors.telefone?.message}</FieldMessage>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="cep">CEP</Label>
                    <div className="flex gap-2">
                      <Input
                        id="cep"
                        placeholder="00000-000"
                        aria-invalid={Boolean(form.formState.errors.endereco?.cep)}
                        aria-describedby="cep-error"
                        {...form.register("endereco.cep", {
                          onChange: () => setCepValidado(false),
                        })}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleBuscarCep}
                        isLoading={cepLoading}
                      >
                        Buscar CEP
                      </Button>
                    </div>
                    {cepValidado ? (
                      <FieldMessage tone="success">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          CEP validado via ViaCEP
                        </span>
                      </FieldMessage>
                    ) : (
                      <FieldMessage id="cep-error">{form.formState.errors.endereco?.cep?.message}</FieldMessage>
                    )}
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="logradouro">Logradouro</Label>
                    <Input
                      id="logradouro"
                      readOnly={cepValidado}
                      aria-invalid={Boolean(form.formState.errors.endereco?.logradouro)}
                      aria-describedby="logradouro-error"
                      {...form.register("endereco.logradouro")}
                    />
                    <FieldMessage id="logradouro-error">{form.formState.errors.endereco?.logradouro?.message}</FieldMessage>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="numero">Número</Label>
                    <Input
                      id="numero"
                      aria-invalid={Boolean(form.formState.errors.endereco?.numero)}
                      aria-describedby="numero-error"
                      {...form.register("endereco.numero")}
                    />
                    <FieldMessage id="numero-error">{form.formState.errors.endereco?.numero?.message}</FieldMessage>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="complemento">Complemento (opcional)</Label>
                    <Input id="complemento" {...form.register("endereco.complemento")} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bairro">Bairro</Label>
                    <Input
                      id="bairro"
                      readOnly={cepValidado}
                      aria-invalid={Boolean(form.formState.errors.endereco?.bairro)}
                      aria-describedby="bairro-error"
                      {...form.register("endereco.bairro")}
                    />
                    <FieldMessage id="bairro-error">{form.formState.errors.endereco?.bairro?.message}</FieldMessage>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cidade">Cidade</Label>
                    <Input
                      id="cidade"
                      readOnly={cepValidado}
                      aria-invalid={Boolean(form.formState.errors.endereco?.cidade)}
                      aria-describedby="cidade-error"
                      {...form.register("endereco.cidade")}
                    />
                    <FieldMessage id="cidade-error">{form.formState.errors.endereco?.cidade?.message}</FieldMessage>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estado">Estado</Label>
                    <Select
                      value={form.watch("endereco.estado")}
                      disabled={cepValidado}
                      onValueChange={(v) =>
                        form.setValue("endereco.estado", v as PerfilFormValues["endereco"]["estado"])
                      }
                    >
                      <SelectTrigger
                        id="estado"
                        aria-invalid={Boolean(form.formState.errors.endereco?.estado)}
                        aria-describedby="estado-error"
                      >
                        <SelectValue placeholder="UF" />
                      </SelectTrigger>
                      <SelectContent>
                        {ESTADOS_BR.map((uf) => (
                          <SelectItem key={uf} value={uf}>
                            {uf}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldMessage id="estado-error">{form.formState.errors.endereco?.estado?.message}</FieldMessage>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={!cepValidado}
                  isLoading={form.formState.isSubmitting}
                >
                  Salvar perfil
                </Button>
              </form>
            </CardContent>
          </Card>
          )}
        </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Perfil;
