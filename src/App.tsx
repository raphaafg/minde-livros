import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/hooks/useAuth";
import { SkipToContent } from "@/components/common/SkipToContent";
import { ScrollToTop } from "@/components/common/ScrollToTop";
import { RouteFallback, AuthFallback } from "@/components/common/RouteFallback";
import Index from "./pages/Index";
import { PrivacyProvider } from "@/hooks/usePrivacy";

const ComoFunciona = lazy(() => import("./pages/ComoFunciona"));
const Contato = lazy(() => import("./pages/Contato"));
const Feedback = lazy(() => import("./pages/Feedback"));
const Solicitar = lazy(() => import("./pages/Solicitar"));
const Doar = lazy(() => import("./pages/Doar"));
const Auth = lazy(() => import("./pages/Auth"));
const MinhasSolicitacoes = lazy(() => import("./pages/MinhasSolicitacoes"));
const Perfil = lazy(() => import("./pages/Perfil"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    {/* `disableTransitionOnChange` evita que todos os elementos animem juntos
        durante a troca de tema — a mudança deve ser instantânea, não uma onda. */}
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <PrivacyProvider>
        <TooltipProvider>
          <Toaster />
          <BrowserRouter>
            <SkipToContent />
            <ScrollToTop />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/como-funciona" element={<ComoFunciona />} />
                <Route path="/solicitar" element={<Solicitar />} />
                <Route path="/minhas-solicitacoes" element={<MinhasSolicitacoes />} />
                <Route path="/doar" element={<Doar />} />
                <Route path="/contato" element={<Contato />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route
                  path="/auth"
                  element={
                    <Suspense fallback={<AuthFallback />}>
                      <Auth />
                    </Suspense>
                  }
                />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/admin" element={<Admin />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
        </PrivacyProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
