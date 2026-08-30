# 📚 MINDE — Tutorial completo para novos colaboradores

> **O que é o MINDE?**
> É uma plataforma solidária de doação de livros. Pessoas que têm livros sobrando podem doá‑los,
> e pessoas que precisam podem solicitá‑los. Tudo pela web, de graça.
>
> **Repositório:** https://github.com/raphaafg/minde-livros
>
> **Tecnologias que o projeto usa:**
> - **Vite** — servidor de desenvolvimento ultra‑rápido
> - **React 18** — biblioteca para construir interfaces
> - **TypeScript** — JavaScript com tipagem (evita muitos bugs)
> - **Tailwind CSS** — estilização por classes utilitárias
> - **shadcn/ui** — componentes visuais prontos (botões, modais, formulários…)
> - **Supabase** — banco de dados + autenticação (funciona como um "Firebase do PostgreSQL")
> - **React Router** — navegação entre páginas sem recarregar o site
> - **TanStack React Query** — gerencia as requisições ao back‑end (cache, loading, erro…)

Este documento é um **tutorial passo a passo** pensado para quem nunca mexeu no projeto.
Ele cobre desde a instalação das ferramentas até a verificação de que tudo está rodando.
Se você já tem experiência, pule para a seção que precisar.

---

## Antes de começar: o que você vai precisar instalar

O projeto roda no seu computador, mas depende de algumas ferramentas instaladas **antes**.
Sem elas, os comandos não vão funcionar. Abaixo está cada uma, **por que** você precisa dela
e **como instalar no Windows**.

### 1. Git (controle de versão)

**Por que precisa?** O Git é o programa que "baixa" o código do GitHub para a sua máquina
e permite que você envie suas alterações de volta. Sem ele, não há como clonar o repositório.

**Como instalar:**
1. Acesse https://git-scm.com/download/win
2. Baixe o instalador (`.exe`) e execute.
3. Durante a instalação, na tela *"Adjusting your PATH environment"*, selecione
   **"Git from the command line and also from 3rd‑party software"**.
   Isso garante que qualquer terminal (inclusive o do Antigravity) consiga encontrar o `git`.
4. Nas demais telas, pode manter as opções padrão e avançar.
5. Após instalar, abra um terminal (PowerShell ou Prompt) e digite:
   ```
   git --version
   ```
   Se aparecer algo como `git version 2.45.0.windows.1`, está tudo certo.

### 2. Node.js + npm (motor JavaScript e gerenciador de pacotes)

**Por que precisa?** O Node.js é o "motor" que executa o servidor de desenvolvimento (Vite),
compila o TypeScript e roda scripts. O npm é o gerenciador de pacotes que instala as bibliotecas
que o projeto utiliza (React, Tailwind, etc.).

**Como instalar:**
1. Acesse https://nodejs.org/en/download/
2. Baixe o instalador **LTS** (versão recomendada, estável). O npm já vem junto.
3. Execute o instalador, aceite os termos e avance com as opções padrão.
4. Após instalar, **feche e reabra** qualquer terminal que estiver aberto (isso atualiza o PATH).
5. Verifique:
   ```
   node -v       →  deve mostrar algo como v20.x.x
   npm -v        →  deve mostrar algo como 9.x.x ou superior
   ```

> **Alternativa avançada:** se quiser gerenciar múltiplas versões do Node, instale o
> [nvm‑windows](https://github.com/coreybutler/nvm-windows/releases).
> Depois rode `nvm install 20` e `nvm use 20`.

### 3. Antigravity (editor de código / IDE)

**Por que precisa?** É o editor onde você vai abrir o projeto, editar arquivos,
rodar comandos no terminal integrado e conversar com a IA para tirar dúvidas sobre o código.

**Como instalar:**
1. Baixe o Antigravity no site oficial e instale normalmente.
2. Abra o Antigravity. Você verá a tela inicial com opções de abrir pasta, clonar repositório, etc.

---

## Passo 1 — Configurar o acesso ao GitHub (SSH ou HTTPS)

**Por que esse passo?** O código do MINDE está hospedado no GitHub, que é um site privado/público
para armazenar repositórios Git. Para baixar (clonar) e enviar (push) código, o GitHub precisa
saber **quem é você**. Existem duas formas de se autenticar:

### Opção A: HTTPS + Token (mais simples para quem nunca usou)

1. Acesse https://github.com e faça login na sua conta.
2. Vá em **Settings** (canto superior direito, clique no seu avatar → Settings).
3. No menu lateral esquerdo, desça até **Developer settings** → **Personal access tokens** → **Tokens (classic)**.
4. Clique em **Generate new token (classic)**.
5. Dê um nome ao token (ex.: "Meu PC - MINDE"), selecione o escopo **repo** (acesso completo a repositórios).
6. Clique em **Generate token** e **copie o token gerado** (ele só aparece uma vez!).
7. Guarde esse token em algum lugar seguro (bloco de notas, gerenciador de senhas, etc.).

Quando o Git pedir senha ao clonar, use:
- **Usuário:** seu login do GitHub
- **Senha:** o token que você acabou de gerar (NÃO é a senha do GitHub)

### Opção B: SSH (mais seguro e prático no dia a dia)

1. Abra o **Git Bash** (instalado junto com o Git) ou o **PowerShell**.
2. Gere uma chave SSH:
   ```
   ssh-keygen -t ed25519 -C "seu@email.com"
   ```
   Aperte **Enter** nas perguntas (caminho padrão e sem passphrase, ou defina uma se quiser).
3. Copie a chave pública para a área de transferência:
   ```
   cat ~/.ssh/id_ed25519.pub | clip
   ```
   (No PowerShell use `Get-Content ~/.ssh/id_ed25519.pub | Set-Clipboard`)
4. No GitHub, vá em **Settings → SSH and GPG keys → New SSH key**.
5. Cole a chave, dê um nome descritivo (ex.: "Notebook do João") e salve.
6. Teste a conexão:
   ```
   ssh -T git@github.com
   ```
   Deve aparecer: `Hi <seu-usuario>! You've successfully authenticated...`

---

## Passo 2 — Clonar o repositório usando o Antigravity

Agora vamos trazer o código do GitHub para o seu computador.

1. Abra o **Antigravity**.
2. Na tela inicial, abra o **terminal integrado**:
   - Menu superior: **Terminal → New Terminal**
   - Ou atalho: `Ctrl + '` (crase)
3. No terminal, **navegue até a pasta onde quer guardar o projeto**.
   Por exemplo, se quiser salvar em `C:\Projetos`:
   ```
   cd C:\Projetos
   ```
   Se a pasta não existir, crie antes:
   ```
   mkdir C:\Projetos
   cd C:\Projetos
   ```
4. **Clone o repositório.** Use o comando correspondente à autenticação que você configurou:

   **Se usou HTTPS (Opção A):**
   ```
   git clone https://github.com/raphaafg/minde-livros.git MINDE
   ```
   (Quando pedir usuário e senha, use seu login e o token.)

   **Se usou SSH (Opção B):**
   ```
   git clone git@github.com:raphaafg/minde-livros.git MINDE
   ```

5. O Git vai baixar todos os arquivos. Quando terminar, entre na pasta:
   ```
   cd MINDE
   ```

6. **Abra a pasta no Antigravity:**
   - Menu: **File → Open Folder…**
   - Navegue até `C:\Projetos\MINDE` (ou onde você clonou) e clique em **Selecionar pasta**.
   - O Antigravity vai recarregar e mostrar todos os arquivos do projeto no painel lateral esquerdo.

---

## Passo 3 — Configurar as variáveis de ambiente (.env)

**Por que esse passo?** A aplicação se conecta ao **Supabase** (banco de dados e autenticação).
As credenciais de conexão (URL e chave) ficam em um arquivo chamado `.env` na raiz do projeto.
Esse arquivo **não está no GitHub** de propósito — credenciais nunca devem ser compartilhadas
publicamente. Por isso você precisa criar o seu.

1. No painel lateral do Antigravity, localize o arquivo `.env.example`. Clique nele para abrir.
   Você verá algo assim:
   ```
   # Supabase (frontend — chaves públicas)
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon
   ```

2. No terminal integrado do Antigravity, copie o arquivo de exemplo:

   **Windows (PowerShell):**
   ```
   Copy-Item .env.example .env
   ```

   **Alternativa (Prompt de comando / cmd):**
   ```
   copy .env.example .env
   ```

3. Agora abra o arquivo `.env` recém‑criado (clique nele no painel lateral) e substitua os valores
   pelos reais. **Peça essas credenciais ao líder do projeto** (Raphael).
   O resultado deve ficar parecido com:
   ```
   VITE_SUPABASE_URL=https://abcdefgh.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVC...
   ```

4. **Salve o arquivo** (`Ctrl + S`).

> **Importante:** nunca faça commit do `.env` no Git. O arquivo `.gitignore` do projeto já está
> configurado para ignorá‑lo, então isso não deve acontecer por acidente.

**Caso você tenha acesso ao painel do Supabase** e precise pegar as credenciais por conta própria:
1. Acesse https://app.supabase.com e faça login.
2. Selecione o projeto do MINDE.
3. No menu lateral, vá em **Settings → API**.
4. Copie o campo **URL** e o campo **anon public** (chave pública anônima).

---

## Passo 4 — Instalar as dependências do projeto

**Por que esse passo?** O código do MINDE usa dezenas de bibliotecas externas (React, Tailwind,
componentes visuais, etc.). Elas não estão no repositório — apenas a **lista** delas está
(no arquivo `package.json`). Você precisa "baixar" essas bibliotecas para a pasta `node_modules`.

1. No terminal integrado do Antigravity (se fechou, abra com `Ctrl + '`), confirme que está
   dentro da pasta do projeto:
   ```
   pwd
   ```
   Deve mostrar algo como `C:\Projetos\MINDE`.

2. Execute:
   ```
   npm ci
   ```

**O que o `npm ci` faz?**
- Lê o arquivo `package-lock.json` (que garante versões exatas) e instala tudo de uma vez.
- Cria a pasta `node_modules` com todas as bibliotecas.
- É mais rápido e mais seguro que `npm install` porque respeita o lockfile à risca.

**Quanto tempo demora?** De 30 segundos a 2 minutos, dependendo da velocidade da internet.

**E se der erro?**
- Se aparecer erro de permissão, rode o terminal como **Administrador**.
- Se aparecer erro de rede, verifique sua conexão com a internet.
- Em último caso, apague `node_modules` e tente de novo:
  ```
  Remove-Item -Recurse -Force node_modules
  npm ci
  ```

---

## Passo 5 — Rodar a aplicação localmente

**Por que esse passo?** Até aqui, você tem o código e as bibliotecas, mas nada está "ligado".
Agora vamos iniciar o servidor de desenvolvimento, que compila o código e serve a aplicação
no seu navegador.

1. No terminal integrado do Antigravity, execute:
   ```
   npm run dev
   ```

2. Aguarde alguns segundos. Você deve ver uma mensagem parecida com:
   ```
   VITE v5.4.19  ready in 258 ms

     ➜  Local:   http://localhost:8080/
     ➜  Network: http://192.168.1.87:8080/
   ```

3. **Abra o navegador** (Chrome, Edge, Firefox…) e acesse o endereço mostrado:
   ```
   http://localhost:8080
   ```
   Você deve ver a página inicial do MINDE com a listagem de livros.

> **O que significa `localhost:8080`?**
> `localhost` é o seu próprio computador. `:8080` é a "porta" onde o Vite está servindo a aplicação.
> Pense numa porta como um canal de TV — o Vite está "transmitindo" no canal 8080.

### E se a porta 8080 já estiver ocupada?

O Vite mostra a mensagem `Port 8080 is in use, trying another one...` e troca sozinho
para **8081**, **8082**, etc. Basta usar o endereço que ele mostrar.

Se quiser liberar a porta manualmente (ex.: outro programa está usando):
```
netstat -a -n -o | findstr :8080
```
Anote o número na coluna **PID** e depois:
```
taskkill /PID <número> /F
```

### Como parar o servidor?

No terminal, pressione `Ctrl + C`. O Vite para e o site sai do ar (normal, porque era local).

---

## Passo 6 — Verificar que tudo está funcionando

Agora que o projeto está rodando, vamos testar os fluxos principais para confirmar que nada
está quebrado. Abra o navegador em `http://localhost:8080` e siga os testes abaixo:

### Teste 1: Página inicial
- **O que fazer:** Simplesmente acessar `http://localhost:8080`.
- **O que esperar:** A home do MINDE carrega com o cabeçalho, listagem de livros e rodapé.
- **Se não funcionar:** Verifique o terminal — se há erros de compilação (vermelho), corrija. Se a tela está em branco, abra o console do navegador (`F12 → Console`) e veja a mensagem de erro.

### Teste 2: Navegação entre páginas
- **O que fazer:** Clique nos links do menu: **Como Funciona**, **Contato**, **Doar**, **Solicitar**.
- **O que esperar:** Cada página carrega sem recarregar o navegador (navegação SPA).
- **Rotas disponíveis no projeto:**
  - `/` — Página inicial (catálogo de livros)
  - `/como-funciona` — Explicação do funcionamento da plataforma
  - `/solicitar` — Formulário para pedir um livro
  - `/doar` — Formulário para doar um livro
  - `/contato` — Página de contato
  - `/auth` — Login e cadastro
  - `/perfil` — Perfil do usuário (requer login)
  - `/minhas-solicitacoes` — Solicitações feitas pelo usuário (requer login)
  - `/admin` — Painel administrativo (requer permissão de admin)

### Teste 3: Login e cadastro
- **O que fazer:** Acesse `/auth`, preencha email e senha e tente se cadastrar ou logar.
- **O que esperar:** Após o login, o cabeçalho muda para mostrar seu nome/avatar e opções de perfil.
- **Se não funcionar:** As credenciais do Supabase no `.env` podem estar erradas. Verifique.

### Teste 4: Doar um livro
- **O que fazer:** Faça login, vá em `/doar`, preencha os dados do livro e envie.
- **O que esperar:** Mensagem de sucesso (toast) e o livro passa a aparecer na listagem.

### Teste 5: Solicitar um livro
- **O que fazer:** Na listagem, clique em um livro e solicite‑o.
- **O que esperar:** O livro aparece em `/minhas-solicitacoes` com status "pendente".

### Teste 6: Console do navegador (verificação técnica)
- **O que fazer:** Com a aplicação aberta, pressione `F12` → aba **Console**.
- **O que esperar:** Nenhum erro vermelho. Warnings amarelos são normais em desenvolvimento.

---

## Solução de problemas comuns

| Sintoma | Causa provável | Como resolver |
|---------|---------------|--------------|
| `npm: command not found` | Node.js não instalado ou terminal não atualizado | Instale o Node.js e **reabra** o terminal |
| `git: command not found` | Git não instalado ou não no PATH | Reinstale o Git marcando a opção de PATH |
| Tela em branco no navegador | Erro de compilação ou `.env` faltando | Olhe o terminal e o console do navegador (`F12`) |
| `Error: VITE_SUPABASE_URL is not defined` | `.env` não existe ou está vazio | Crie o `.env` a partir do `.env.example` e preencha |
| `EACCES: permission denied` | Permissão insuficiente | Rode o terminal como Administrador |
| `node_modules` corrompido | Instalação parcial ou erro de rede | `Remove-Item -Recurse -Force node_modules` → `npm ci` |
| Porta 8080 ocupada | Outro programa usando a porta | O Vite troca sozinho; ou use `netstat` + `taskkill` |

---

## Como contribuir com código (fluxo Git)

Depois de testar e confirmar que está tudo ok, você pode começar a desenvolver.
O fluxo de trabalho segue o padrão **Git Flow simplificado**:

1. **Crie uma branch** para a sua tarefa. Nunca trabalhe direto na `main`:
   ```
   git checkout -b feature/nome-da-sua-tarefa
   ```
   Exemplo: `git checkout -b feature/filtro-por-categoria`

2. **Faça suas alterações** nos arquivos dentro da pasta `src/`.

3. **Teste localmente** — rode `npm run dev` e veja se tudo funciona.

4. **Salve (commit) suas mudanças:**
   ```
   git add .
   git commit -m "feat: adiciona filtro por categoria na listagem"
   ```

5. **Envie para o GitHub:**
   ```
   git push origin feature/nome-da-sua-tarefa
   ```

6. **Abra um Pull Request (PR)** no GitHub:
   - Acesse https://github.com/raphaafg/minde-livros
   - O GitHub vai mostrar um banner sugerindo abrir um PR da sua branch.
   - Clique, descreva o que fez e envie para revisão.

---

## Estrutura de pastas do projeto (para referência)

```
MINDE/
├── docs/               ← documentação (este arquivo está aqui)
├── public/             ← arquivos estáticos (favicon, imagens…)
├── src/                ← código-fonte principal
│   ├── assets/         ← imagens e recursos usados nos componentes
│   ├── components/     ← componentes React reutilizáveis
│   │   ├── ui/         ← componentes shadcn/ui (Button, Dialog, Input…)
│   │   └── common/     ← componentes compartilhados (Header, Footer…)
│   ├── hooks/          ← hooks customizados (useAuth, etc.)
│   ├── integrations/   ← configuração do Supabase
│   ├── lib/            ← utilitários e helpers
│   ├── pages/          ← páginas da aplicação (Index, Doar, Solicitar…)
│   ├── services/       ← funções que chamam APIs externas
│   ├── types/          ← tipos TypeScript compartilhados
│   ├── App.tsx         ← componente raiz com rotas e providers
│   ├── main.tsx        ← ponto de entrada da aplicação
│   └── index.css       ← estilos globais e configuração Tailwind
├── supabase/           ← configurações e edge functions do Supabase
├── .env.example        ← modelo das variáveis de ambiente
├── .env                ← suas credenciais locais (NÃO vai para o Git)
├── package.json        ← lista de dependências e scripts
├── package-lock.json   ← versões exatas das dependências
├── vite.config.ts      ← configuração do Vite (porta, aliases…)
├── tailwind.config.ts  ← configuração do Tailwind CSS
└── tsconfig.json       ← configuração do TypeScript
```

---

## Resumo rápido (para quem já sabe o que está fazendo)

```powershell
# Instalar Git e Node.js (baixar instaladores .exe dos sites oficiais)

# Clonar
cd C:\Projetos
git clone https://github.com/raphaafg/minde-livros.git MINDE
cd MINDE

# Configurar variáveis de ambiente
Copy-Item .env.example .env
# Abra .env e preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

# Instalar dependências
npm ci

# Rodar
npm run dev
# Abra http://localhost:8080 no navegador
```

---

### 🎉 Pronto!

Se chegou até aqui e o MINDE está rodando no seu navegador, parabéns — seu ambiente está
configurado. Agora é só codar! Se tiver qualquer dúvida, pergunte ao Raphael ou abra uma
**issue** no GitHub.
