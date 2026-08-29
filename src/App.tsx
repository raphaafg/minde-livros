import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import ComoFunciona from "./pages/ComoFunciona";
import Contato from "./pages/Contato";
import Solicitar from "./pages/Solicitar";
import Doar from "./pages/Doar";
import Auth from "./pages/Auth";
import MinhasSolicitacoes from "./pages/MinhasSolicitacoes";
import Perfil from "./pages/Perfil";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    {/* `disableTransitionOnChange` evita que todos os elementos animem juntos
        durante a troca de tema — a mudança deve ser instantânea, não uma onda. */}
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/como-funciona" element={<ComoFunciona />} />
              <Route path="/solicitar" element={<Solicitar />} />
              <Route path="/minhas-solicitacoes" element={<MinhasSolicitacoes />} />
              <Route path="/doar" element={<Doar />} />
              <Route path="/contato" element={<Contato />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/admin" element={<Admin />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
