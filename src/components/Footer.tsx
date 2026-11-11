import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { footerLinksForRole } from "@/lib/nav";

const Footer = () => {
  const { user } = useAuth();
  const { profile, isAdmin } = useProfile(user?.id);
  const quickLinks = footerLinksForRole(profile?.tipo_usuario, Boolean(user), isAdmin);
  return (
    <footer className="border-t bg-muted/40">
      <div className="container mx-auto py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-base font-semibold tracking-tight">
              <span aria-hidden="true">📚</span>
              <span>MINDÊ LIVROS</span>
            </p>
            <p className="measure text-sm leading-relaxed text-muted-foreground">
              Movimento de Inclusão e Navegação para Doação e Educação. Conectando pessoas que
              precisam de livros a pessoas que desejam doar.
            </p>
          </div>

          <nav aria-labelledby="footer-links" className="space-y-3">
            <h2 id="footer-links" className="text-sm font-medium text-foreground">
              Links rápidos
            </h2>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground transition-colors duration-fast hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-3">
            <h2 className="text-sm font-medium text-foreground">Contato</h2>
            <a
              href="mailto:contato.mindelivros@gmail.com"
              className="block text-sm text-muted-foreground transition-colors duration-fast hover:text-foreground"
            >
              contato.mindelivros@gmail.com
            </a>
          </div>
        </div>

        <div className="mt-12 border-t pt-8">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} MINDÊ LIVROS. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
