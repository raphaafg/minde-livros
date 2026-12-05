export interface NavItem {
  label: string;
  href: string;
}

const HOME: NavItem = { label: "Home", href: "/" };
const COMO_FUNCIONA: NavItem = { label: "Como Funciona", href: "/como-funciona" };
const CONTATO: NavItem = { label: "Contato", href: "/contato" };
const FEEDBACK: NavItem = { label: "Feedback", href: "/feedback" };

export const SOLICITAR: NavItem = { label: "Solicitar Livro", href: "/solicitar" };
export const MINHAS: NavItem = { label: "Minhas Solicitações", href: "/minhas-solicitacoes" };
export const DOAR: NavItem = { label: "Doar Livro", href: "/doar" };
export const ADMIN: NavItem = { label: "Administração", href: "/admin" };

/**
 * Uma conta, um papel.
 *
 * Visitante vê as duas portas (ainda vai escolher no cadastro).
 * Consumidor não recebe atalho de doar; doador não recebe atalho de solicitar.
 * Enquanto o perfil carrega, só o que independe do papel.
 */
export function navItemsForRole(
  tipoUsuario: string | null | undefined,
  isLoggedIn: boolean,
  isAdmin = false,
): NavItem[] {
  const start = [HOME, COMO_FUNCIONA];
  const end = [CONTATO, FEEDBACK];
  const adminItems = isAdmin ? [ADMIN] : [];

  if (!isLoggedIn) {
    return [...start, SOLICITAR, DOAR, ...end];
  }
  if (tipoUsuario === "consumidor") {
    return [...start, SOLICITAR, MINHAS, ...adminItems, ...end];
  }
  if (tipoUsuario === "doador") {
    return [...start, DOAR, ...adminItems, ...end];
  }
  return [...start, ...adminItems, ...end];
}

export function footerLinksForRole(
  tipoUsuario: string | null | undefined,
  isLoggedIn: boolean,
  isAdmin = false,
): NavItem[] {
  return navItemsForRole(tipoUsuario, isLoggedIn, isAdmin).filter((item) => item.href !== "/");
}

export interface HeroCta {
  href: string;
  label: string;
  variant: "default" | "outline";
}

export function heroCtasForRole(
  tipoUsuario: string | null | undefined,
  isLoggedIn: boolean,
): HeroCta[] {
  if (!isLoggedIn) {
    return [
      { href: "/solicitar", label: "Solicitar um livro", variant: "default" },
      { href: "/doar", label: "Quero doar", variant: "outline" },
    ];
  }
  if (tipoUsuario === "consumidor") {
    return [
      { href: "/solicitar", label: "Solicitar um livro", variant: "default" },
      { href: "/minhas-solicitacoes", label: "Minhas solicitações", variant: "outline" },
    ];
  }
  if (tipoUsuario === "doador") {
    return [{ href: "/doar", label: "Ver pedidos para doar", variant: "default" }];
  }
  return [];
}

export function impactCtaForRole(
  tipoUsuario: string | null | undefined,
  isLoggedIn: boolean,
): { href: string; label: string } {
  if (isLoggedIn && tipoUsuario === "consumidor") {
    return { href: "/solicitar", label: "Solicitar um livro" };
  }
  if (isLoggedIn && tipoUsuario === "doador") {
    return { href: "/doar", label: "Ver pedidos para doar" };
  }
  return { href: "/doar", label: "Faça parte dessa comunidade" };
}
