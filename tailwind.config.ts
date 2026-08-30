import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        // Em macOS/iOS o stack nativo entrega SF Pro antes de qualquer download.
        // Nos demais sistemas, Inter (self-hosted) assume com métricas próximas.
        sans: [
          "Inter Variable",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Text",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        // Superfície neutra de hover/seleção (semântica shadcn).
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        // Amarelo da marca — destaque pontual, nunca superfície de hover.
        highlight: {
          DEFAULT: "hsl(var(--highlight))",
          foreground: "hsl(var(--highlight-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
        overlay: "hsl(var(--overlay))",
        status: {
          purchased: "hsl(var(--status-purchased))",
          shipped: "hsl(var(--status-shipped))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      backgroundImage: {
        "hero-gradient": "var(--hero-gradient)",
      },
      borderRadius: {
        sm: "calc(var(--radius) - 4px)",
        md: "calc(var(--radius) - 2px)",
        lg: "var(--radius)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
        "2xl": "var(--shadow-xl)",
        // Aliases mantidos para não quebrar chamadas existentes.
        soft: "var(--shadow-sm)",
        hover: "var(--shadow-md)",
      },
      transitionDuration: {
        micro: "var(--duration-micro)",
        fast: "var(--duration-fast)",
        medium: "var(--duration-medium)",
        slow: "var(--duration-slow)",
        page: "var(--duration-page)",
      },
      // Tailwind prefixa estas chaves com `ease-`: ease-enter, ease-exit, ...
      transitionTimingFunction: {
        enter: "var(--ease-out)",
        exit: "var(--ease-in)",
        standard: "var(--ease-inout)",
        spring: "var(--ease-spring)",
      },
      backdropBlur: {
        subtle: "var(--blur-subtle)",
        panel: "var(--blur-panel)",
        overlay: "var(--blur-overlay)",
      },
      zIndex: {
        sticky: "10",
        header: "40",
        overlay: "50",
        modal: "60",
        toast: "70",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        // Entrada curta: 6px. Nada deve "voar" pela tela.
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-out-down": {
          from: { opacity: "1", transform: "translateY(0)" },
          to: { opacity: "0", transform: "translateY(4px)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.98)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "scale-out": {
          from: { opacity: "1", transform: "scale(1)" },
          to: { opacity: "0", transform: "scale(0.98)" },
        },
        // Pulso mais suave que o `animate-pulse` padrão (que desce até 0.5).
        skeleton: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        "accordion-down": "accordion-down var(--duration-medium) var(--ease-out)",
        "accordion-up": "accordion-up var(--duration-fast) var(--ease-in)",
        "fade-in": "fade-in var(--duration-medium) var(--ease-out) both",
        "fade-out": "fade-out var(--duration-fast) var(--ease-in) both",
        "fade-in-up": "fade-in-up var(--duration-slow) var(--ease-out) both",
        "fade-in-up-list": "fade-in-up var(--duration-medium) var(--ease-out) both",
        "fade-out-down": "fade-out-down var(--duration-fast) var(--ease-in) both",
        "scale-in": "scale-in var(--duration-medium) var(--ease-out) both",
        "scale-out": "scale-out var(--duration-fast) var(--ease-in) both",
        skeleton: "skeleton 1.8s var(--ease-inout) infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
