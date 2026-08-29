import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

/**
 * Hierarquia de ênfase, da maior para a menor:
 *
 *   default (primary) → outline (secondary) → ghost → link
 *
 * `destructive` é ortogonal: sinaliza risco, não posição na hierarquia.
 * `secondary` é o verde da marca, usado nos fluxos de doação — não é um nível
 * de ênfase, é uma segunda cor de marca.
 *
 * Deve existir no máximo UM botão de ênfase máxima por área de decisão.
 */
const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-md text-sm font-medium",
    "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    // Só propriedades baratas: cor, opacidade e transform.
    "transition-[background-color,border-color,color,opacity,transform] duration-fast ease-standard",
    // Feedback tátil no press.
    "active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/90",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",

        // Aliases da nomenclatura anterior (Fase 5, D4). Mantidos para não
        // quebrar as chamadas existentes; migrar gradualmente para a hierarquia acima.
        hero: "bg-highlight text-highlight-foreground shadow-xs hover:bg-highlight/90 font-semibold",
        donate: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/90",
        request: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
      },
      size: {
        sm: "h-9 px-3",
        default: "h-10 px-4 py-2",
        lg: "h-11 px-6 text-[0.9375rem]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /**
   * Exibe um spinner sobreposto preservando largura e altura do botão.
   *
   * O rótulo permanece no fluxo (apenas invisível), então NÃO troque o texto
   * por "Enviando..." — a troca é justamente o que causa salto de layout.
   * Ignorado quando `asChild` é usado, pois o Slot exige um único filho.
   */
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading, children, disabled, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
          {children}
        </Slot>
      );
    }

    // Sem a prop, o DOM permanece idêntico ao anterior — nenhum botão
    // existente muda de estrutura por causa desta funcionalidade.
    if (isLoading === undefined) {
      return (
        <button
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          disabled={disabled}
          {...props}
        >
          {children}
        </button>
      );
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        {...props}
      >
        <span
          className={cn(
            "inline-flex items-center justify-center gap-2",
            isLoading && "invisible",
          )}
        >
          {children}
        </span>
        {isLoading && (
          <span className="absolute inset-0 inline-flex items-center justify-center">
            <Spinner size="md" />
          </span>
        )}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
