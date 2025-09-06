import { Link } from "react-router-dom";
import { BookOpen, Mail, MessageCircle, Instagram } from "lucide-react";

const Footer = () => {
  const quickLinks = [
    { label: "Como Funciona", href: "/como-funciona" },
    { label: "Solicitar Livro", href: "/solicitar" },
    { label: "Doar Livro", href: "/doar" },
    { label: "Contato", href: "/contato" },
  ];

  const socialLinks = [
    { 
      label: "WhatsApp", 
      href: "https://wa.me/5511999999999", 
      icon: MessageCircle,
      color: "hover:text-green-500" 
    },
    { 
      label: "Instagram", 
      href: "https://instagram.com/mindelivros", 
      icon: Instagram,
      color: "hover:text-pink-500" 
    },
    { 
      label: "E-mail", 
      href: "mailto:contato@mindelivros.com.br", 
      icon: Mail,
      color: "hover:text-blue-500" 
    },
  ];

  return (
    <footer className="bg-muted py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Logo e Descrição */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">📚 MINDÊ LIVROS</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Movimento de Inclusão e Navegação para Doação e Educação
            </p>
            <p className="text-sm text-muted-foreground">
              Conectando pessoas que precisam de livros a pessoas que desejam doar.
            </p>
          </div>

          {/* Links Rápidos */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Links Rápidos</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link 
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato e Redes Sociais */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Contato</h3>
            <div className="flex gap-4">
              {socialLinks.map((social) => {
                const IconComponent = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-muted-foreground transition-colors ${social.color}`}
                    title={social.label}
                  >
                    <IconComponent className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
            <p className="text-sm text-muted-foreground">
              contato@mindelivros.com.br
            </p>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 MINDÊ LIVROS. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;