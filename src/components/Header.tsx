import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Shield, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
}

const BASE_START: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Como Funciona", href: "/como-funciona" },
];

const BASE_END: NavItem[] = [{ label: "Contato", href: "/contato" }];

const SOLICITAR: NavItem = { label: "Solicitar Livro", href: "/solicitar" };
const MINHAS: NavItem = { label: "Minhas Solicitações", href: "/minhas-solicitacoes" };
const DOAR: NavItem = { label: "Doar Livro", href: "/doar" };

/**
 * A navegação mostra apenas o que é acionável para o papel do usuário.
 *
 * Antes, os 8 itens apareciam para todo mundo — um doador via "Minhas
 * Solicitações" e um visitante via áreas que exigiam login.
 * "Meu Perfil", "Admin" e "Sair" saíram da barra para o menu de conta.
 */
function navItemsForRole(tipoUsuario: string | null | undefined, isLoggedIn: boolean): NavItem[] {
  if (!isLoggedIn) {
    return [...BASE_START, SOLICITAR, DOAR, ...BASE_END];
  }
  if (tipoUsuario === "consumidor") {
    return [...BASE_START, SOLICITAR, MINHAS, ...BASE_END];
  }
  if (tipoUsuario === "doador") {
    return [...BASE_START, DOAR, ...BASE_END];
  }
  // Perfil ainda carregando: mostramos só o que independe do papel.
  return [...BASE_START, ...BASE_END];
}

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { profile, isAdmin } = useProfile(user?.id);

  const menuItems = navItemsForRole(profile?.tipo_usuario, Boolean(user));
  const isActive = (href: string) => location.pathname === href;
  const accountName = user?.email?.split("@")[0] ?? "";

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: "Não foi possível sair",
        description: "Tente novamente em instantes.",
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Sessão encerrada", description: "Até logo!" });
  };

  const navLinkClass = (href: string) =>
    cn(
      "text-sm transition-colors duration-fast ease-standard",
      isActive(href)
        ? "font-medium text-foreground"
        : "font-normal text-muted-foreground hover:text-foreground",
    );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-header h-16",
        // Material translúcido: o conteúdo desliza por baixo com continuidade,
        // em vez de sumir atrás de uma faixa opaca.
        "border-b border-border/60 bg-background/72 backdrop-blur-panel",
      )}
    >
      <div className="container mx-auto flex h-full items-center justify-between gap-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-base font-semibold tracking-tight transition-opacity duration-fast hover:opacity-70"
        >
          <span aria-hidden="true">📚</span>
          <span>MINDÊ LIVROS</span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={navLinkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden gap-1.5 md:inline-flex">
                  <User aria-hidden="true" />
                  <span className="max-w-32 truncate">{accountName}</span>
                  <ChevronDown className="opacity-60" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuLabel className="font-normal text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/perfil" className="gap-2">
                    <User className="size-4" aria-hidden="true" />
                    Meu perfil
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="gap-2">
                      <Shield className="size-4" aria-hidden="true" />
                      Administração
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={handleSignOut} className="gap-2">
                  <LogOut className="size-4" aria-hidden="true" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" className="hidden md:inline-flex" asChild>
              <Link to="/auth">Entrar</Link>
            </Button>
          )}

          {/* O Sheet traz focus trap, fechamento por ESC e clique fora — o menu
              anterior era uma div solta, sem nenhum desses comportamentos. */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="size-9 md:hidden" aria-label="Abrir menu">
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(20rem,85vw)]">
              <SheetHeader className="text-left">
                <SheetTitle className="text-base">Menu</SheetTitle>
              </SheetHeader>

              <nav aria-label="Navegação principal" className="mt-6 flex flex-col">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "-mx-2 rounded-md px-2 py-2.5 text-sm transition-colors duration-fast",
                      isActive(item.href)
                        ? "bg-accent font-medium text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <Separator className="my-6" />

              {user ? (
                <div className="flex flex-col gap-1">
                  <p className="truncate px-2 pb-2 text-xs text-muted-foreground">{user.email}</p>
                  <Link
                    to="/perfil"
                    onClick={() => setIsMenuOpen(false)}
                    className="-mx-2 flex items-center gap-2 rounded-md px-2 py-2.5 text-sm text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground"
                  >
                    <User className="size-4" aria-hidden="true" />
                    Meu perfil
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="-mx-2 flex items-center gap-2 rounded-md px-2 py-2.5 text-sm text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground"
                    >
                      <Shield className="size-4" aria-hidden="true" />
                      Administração
                    </Link>
                  )}
                  <Button
                    variant="outline"
                    className="mt-3 w-full"
                    onClick={() => {
                      setIsMenuOpen(false);
                      void handleSignOut();
                    }}
                  >
                    <LogOut aria-hidden="true" />
                    Sair
                  </Button>
                </div>
              ) : (
                <Button className="w-full" asChild onClick={() => setIsMenuOpen(false)}>
                  <Link to="/auth">Entrar</Link>
                </Button>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
