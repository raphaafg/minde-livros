# MINDÊ LIVROS

**Movimento de Inclusão e Navegação para Doação e Educação**

Plataforma web solidária que conecta pessoas que precisam de livros a doadores dispostos a contribuir para a democratização do acesso à leitura e à educação.

## Tecnologias utilizadas

- **Frontend:** React 18, TypeScript, Vite
- **Interface e Estilização:** Tailwind CSS, shadcn/ui, Lucide Icons
- **Backend e Banco de Dados:** Supabase (Autenticação, PostgreSQL com Row Level Security e Edge Functions)
- **Formulários e Validação:** React Hook Form, Zod

## Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior) e npm
- Projeto configurado no [Supabase](https://supabase.com/) (para URL e chave pública `anon`)

## Como executar localmente

1. Clone o repositório e acesse a pasta do projeto:
   ```bash
   git clone https://github.com/raphaafg/minde-livros.git
   cd minde-livros
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente a partir do arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```
   Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `.env`.

4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

5. Para gerar a versão de produção:
   ```bash
   npm run build
   ```

## Estrutura do projeto

- `src/` — código-fonte da aplicação React (páginas, componentes, hooks e integrações)
- `supabase/` — migrations SQL e Edge Functions
- `docs/requirements/` — rastreabilidade de requisitos
- `ref/` — materiais acadêmicos, documento de requisitos e diagrama de classes

## Autores

- Gabriel
- Raphael
