import { Link } from "react-router-dom";
import { Mail, MessageCircle, Instagram } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { footerLinksForRole } from "@/lib/nav";

const socialLinks = [
  { label: "WhatsApp", href: "https://wa.me/5511999999999", icon: MessageCircle },
  { label: "Instagram", href: "https://instagram.com/mindelivros", icon: Instagram },
  { label: "E-mail", href: "mailto:contato@mindelivros.com.br", icon: Mail },
];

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
              href="mailto:contato@mindelivros.com.br"
              className="block text-sm text-muted-foreground transition-colors duration-fast hover:text-foreground"
            >
              contato@mindelivros.com.br
            </a>
            <div className="flex gap-1 pt-1">
              {socialLinks.map((social) => {
                const IconComponent = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground"
                  >
                    <IconComponent className="size-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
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
