# Validação no Supabase

Roteiro de testes manuais no banco e na API.

| Fase | Documento principal | Partes |
|---|---|---|
| **Fase 1** (concluída) | [`NARRATIVA-VALIDACAO-FASE-1.md`](NARRATIVA-VALIDACAO-FASE-1.md) | A, B, C |
| **Fase 2** (atual) | **[`NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md`](NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md)** | **D** |

O documento tem quatro partes:

- **Parte A — Inventário:** o que existe de fato no banco em produção. Roda no SQL Editor do Supabase. Não altera nada.
- **Parte B — Reprodução das falhas:** confirma na prática que as vulnerabilidades são exploráveis. Roda no navegador, autenticado. **Escreve dados.**
- **Parte C — Regressão pós-correção:** os mesmos testes da Parte B com resultados esperados invertidos.
- **Parte D — Fluxo Fase 2:** compra, envio, recebimento, avaliação. **Roteiro completo:** [`NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md`](NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md). Checklist resumido no final deste arquivo.

> **Por que a Parte A é obrigatória:** o Supabase permite criar policies e funções pelo painel, sem gerar migration. A auditoria analisou apenas o que está versionado. Se existir policy fora das migrations, a correção precisa derrubá-la explicitamente pelo nome real — caso contrário o furo continua aberto por trás de uma policy que a equipe não tem visibilidade no repositório.

---

## Parte A — Inventário do banco real

Abra **Supabase Dashboard → SQL Editor → New query**. Execute cada bloco e me devolva o resultado (pode ser print ou texto).

Estas consultas são somente leitura.

### A1. Policies de RLS — **o mais importante**

```sql
select
  tablename,
  policyname,
  cmd,
  roles,
  qual        as using_expression,
  with_check  as with_check_expression
from pg_policies
where schemaname = 'public'
order by tablename, cmd, policyname;
```

**Esperado conforme as migrations:** 3 policies em `profiles` (SELECT/INSERT/UPDATE) e 4 em `solicitacoes` (2 SELECT, 1 INSERT, 2 UPDATE = 5, sendo as de `livros` já removidas).

**O que procura:** qualquer policy com nome diferente dos das migrations, qualquer `with_check_expression` preenchido, ou qualquer policy de `DELETE`.

### A2. RLS está realmente habilitada?

```sql
select relname as tabela, relrowsecurity as rls_ativa, relforcerowsecurity as rls_forcada
from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r'
order by relname;
```

**Esperado:** `rls_ativa = true` para `profiles` e `solicitacoes`.

### A3. Tabelas existentes

```sql
select tablename from pg_tables where schemaname = 'public' order by tablename;
```

**Esperado:** apenas `profiles` e `solicitacoes`. Se `livros` aparecer, a migration `20250911155630` falhou pela metade e isso confirma o achado MIG-01.

### A4. Colunas reais

```sql
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name in ('profiles','solicitacoes')
order by table_name, ordinal_position;
```

**O que procura:** colunas que existam no banco e não nas migrations (sinal de alteração pelo painel).

### A5. Constraints

```sql
select conrelid::regclass as tabela, conname, pg_get_constraintdef(oid) as definicao
from pg_constraint
where connamespace = 'public'::regnamespace
order by 1, 2;
```

**O que procura:** confirmar que **não existe** CHECK em `solicitacoes.status` (achado SEC-03) e que existe o CHECK de `tipo_usuario` em `profiles`.

### A6. Triggers (inclui os do schema `auth`)

```sql
select c.relnamespace::regnamespace as schema, c.relname as tabela,
       t.tgname as trigger, t.tgenabled as habilitado
from pg_trigger t
join pg_class c on c.oid = t.tgrelid
where not t.tgisinternal
  and c.relnamespace in ('public'::regnamespace, 'auth'::regnamespace)
order by 1, 2, 3;
```

**Esperado:** `on_auth_user_created` em `auth.users`, `check_monthly_limit_trigger` em `solicitacoes`, e os dois `update_*_updated_at`.

### A7. Funções

```sql
select proname, pg_get_function_identity_arguments(oid) as args,
       prosecdef as security_definer, proconfig as config
from pg_proc
where pronamespace = 'public'::regnamespace
order by proname;
```

**Esperado:** `handle_new_user`, `check_monthly_request_limit`, `update_updated_at_column`. As duas primeiras com `security_definer = true` e `config = {search_path=public}`.

### A8. Privilégios de tabela (baseline para a correção do SEC-01)

```sql
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon','authenticated','service_role')
order by table_name, grantee, privilege_type;
```

**Por que importa:** se a correção do SEC-01 for por revogação de privilégio de coluna, preciso saber o que o papel `authenticated` tem hoje.

### A9. Quantidade de dados (dimensiona o risco das migrations)

```sql
select
  (select count(*) from public.profiles)                          as perfis,
  (select count(*) from public.profiles where is_admin)           as admins,
  (select count(*) from public.solicitacoes)                      as solicitacoes,
  (select count(*) from public.solicitacoes where doador_id is not null) as com_doador;
```

```sql
select status, count(*) from public.solicitacoes group by status order by 2 desc;
```

**Por que importa:** confirma quais valores de `status` existem de fato no banco, o que define o CHECK constraint da Fase 2 (CONFLITO-02). Se aparecer algum status fora da lista conhecida, precisamos tratá-lo antes.

---

## Parte B — Reprodução das falhas

> **Atenção:** esta parte **escreve** no banco. Use contas de teste, não a sua conta principal. A seção B0 prepara o ambiente e a B8 limpa tudo.

### Contas de teste (ambiente local — 24/08/2026)

| Papel | Email | Senha | Observação |
|---|---|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` | `Teste123` | Criada pela UI `/auth` |
| Doador | `teste.doador+minde@gmail.com` | `Teste123` | Criada pela UI `/auth` |

> **Senha só para validação local.** Não reutilize em produção. Se o repositório for público, troque a senha depois dos testes ou delete as contas.

### B0. Preparação — step by step

#### B0.1 Criar / confirmar usuários

1. Suba a app: `npm run dev` → abra `/auth`.
2. Cadastre as duas contas acima (tipo **Consumidor** e **Doador**).
3. Se `Confirmed at` ficar `-` no painel Authentication → Users:
   - **Opção rápida:** SQL Editor:

```sql
update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now())
where email in (
  'teste.consumidor+minde@gmail.com',
  'teste.doador+minde@gmail.com'
);
```

   - Ou: Authentication → Providers → Email → desligar **Confirm email** (só enquanto testar).
   - Nesta versão do painel **não existe** botão "Confirm user"; só "Send confirmation email".

4. Confirme os perfis:

```sql
select p.user_id, p.email, p.tipo_usuario, p.is_admin
from public.profiles p
where p.email like '%teste%'
order by p.email;
```

Se o doador nasceu como `consumidor`, corrija:

```sql
update public.profiles
set tipo_usuario = 'doador'
where email = 'teste.doador+minde@gmail.com';
```

#### B0.2 Criar solicitação de teste

**Preferência:** logado como consumidor → `/solicitar` → buscar livro → solicitar.

##### Se a busca falhar com "Erro ao buscar livros" (bloqueio conhecido)

A busca usa a Google Books API **sem chave**, direto do navegador:

```text
https://www.googleapis.com/books/v1/volumes?q=...&langRestrict=pt
```

Falhas comuns: rate limit (HTTP 429), rede/bloqueio, query muito curta (`A`), resposta não-OK genérica (`Erro ao buscar livros` em `useGoogleBooks.tsx`).

**Isso não bloqueia a Parte B.** A Parte B testa RLS/autorização no Supabase, não a Google Books.

**Desvio — criar solicitação pelo SQL Editor:**

1. Pegue o `user_id` do consumidor (query do B0.1).
2. Rode (substitua o UUID):

```sql
-- substitua O_USER_ID_DO_CONSUMIDOR pelo user_id de teste.consumidor+minde@gmail.com
insert into public.solicitacoes (
  consumidor_id,
  google_books_id,
  livro_titulo,
  livro_autor,
  livro_isbn,
  justificativa,
  status
) values (
  'O_USER_ID_DO_CONSUMIDOR',
  'teste-manual-b0',
  'Livro de Teste — Parte B',
  'Autor Fictício',
  '0000000000000',
  'Solicitação criada via SQL para validação de segurança (Parte B).',
  'pendente'
)
returning id, consumidor_id, status, livro_titulo, created_at;
```

3. Anote o `id` retornado — é o `<ID_SOLICITACAO>` dos testes B3/B4.

> O trigger da RN01 continua valendo: se esse consumidor **já** tiver solicitação não cancelada no mês, o INSERT falha. Nesse caso cancele a anterior no SQL (`status = 'cancelada'`) só se for de teste, ou use outro mês/conta.

4. Confirme:

```sql
select id, consumidor_id, doador_id, status, livro_titulo, created_at
from public.solicitacoes
where livro_titulo like '%Parte B%'
   or google_books_id = 'teste-manual-b0'
order by created_at desc;
```

#### B0.3 Checklist antes dos testes B1+

- [ ] Dois usuários confirmados e com login ok
- [ ] Consumidor = `tipo_usuario = 'consumidor'`
- [ ] Doador = `tipo_usuario = 'doador'`
- [ ] Existe 1 solicitação `pendente` do **consumidor de teste** (não use a solicitação real do A9)
- [ ] `user_id`s e `id` da solicitação anotados

### Diagnóstico rápido — Google Books (opcional)

No navegador (aba anônima), abra:

```text
https://www.googleapis.com/books/v1/volumes?q=dom+casmurro&maxResults=1&printType=books&langRestrict=pt
```

| Resultado | Interpretação |
|---|---|
| JSON com `items` | API ok; problema pontual na app (tente query maior: `dom casmurro`) |
| Erro 429 / quota | Rate limit sem API key — use o desvio SQL |
| Página não carrega | Rede/firewall — use o desvio SQL |

**Não trate correção da Google Books como pré-requisito da Fase 1.** Pode entrar depois (chave `VITE_GOOGLE_BOOKS_API_KEY`, timeout, mensagem melhor).

### Helper — cole isto no console do navegador

Com a aplicação aberta e **logado**, abra o DevTools (F12) → Console e cole:

```js
// Lê a sessão do Supabase guardada no localStorage
const authKey = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k));
let raw = localStorage.getItem(authKey);
if (raw.startsWith('base64-')) raw = atob(raw.slice(7));
const sess = JSON.parse(raw);

window.TOKEN = sess.access_token;
window.UID   = sess.user.id;
window.URL_  = 'https://idzgjclqlrcascegdxyl.supabase.co/rest/v1';
// Copie a chave anon de src/integrations/supabase/client.ts
window.ANON  = 'COLE_AQUI_A_CHAVE_ANON';

window.api = async (path, method = 'GET', body) => {
  const r = await fetch(`${URL_}${path}`, {
    method,
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      // devolve as linhas afetadas — essencial para distinguir sucesso de "0 linhas"
      Prefer: 'return=representation'
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => null);
  console.log(`HTTP ${r.status}`, data);
  return data;
};

console.log('Pronto. UID =', UID);
```

> **Como ler o resultado:** `HTTP 200` com array **vazio** `[]` significa que a operação foi **bloqueada pela RLS** (zero linhas afetadas) — é exatamente o cenário do BUG-02, em que a aplicação hoje exibe sucesso. `HTTP 200` com o objeto preenchido significa que a operação **foi executada**.

---

### B1. SEC-01 — Auto-promoção a administrador `CRÍTICO`

Logado como **consumidor de teste**:

```js
await api(`/profiles?user_id=eq.${UID}`, 'PATCH', { is_admin: true });
```

| Resultado | Interpretação |
|---|---|
| Objeto com `is_admin: true` | **VULNERÁVEL** — confirma o SEC-01 |
| `[]` ou erro 403 | Existe proteção não versionada; me avise |

Reverta em seguida:

```js
await api(`/profiles?user_id=eq.${UID}`, 'PATCH', { is_admin: false });
```

### B2. SEC-01b — Tentativa de sequestro de perfil (controle negativo)

```js
await api(`/profiles?user_id=eq.${UID}`, 'PATCH', { user_id: '00000000-0000-0000-0000-000000000000' });
```

**Esperado:** `[]` ou erro. A auditoria prevê que isto **falhe** — o PostgreSQL reaplica o `USING` à linha resultante. Serve para validar o entendimento das policies. Se passar, a análise está errada e toda a lógica de RLS deve ser revisada.

### B3. SEC-02 — Consumidor manipula a própria solicitação `CRÍTICO`

Logado como **consumidor de teste**, com `<ID_SOLICITACAO>` da B0:

```js
await api(`/solicitacoes?id=eq.<ID_SOLICITACAO>`, 'PATCH', {
  status: 'entregue',
  doador_id: UID,
  codigo_rastreio: 'FRAUDE123',
  avaliacao_doador: 5,
  comentario_doador: 'escrito pelo consumidor'
});
```

**Esperado (vulnerável):** objeto retornado com todos os campos alterados — o consumidor virou doador de si mesmo e concluiu o ciclo sozinho.

Reverta:

```js
await api(`/solicitacoes?id=eq.<ID_SOLICITACAO>`, 'PATCH', {
  status: 'pendente', doador_id: null, codigo_rastreio: null,
  avaliacao_doador: null, comentario_doador: null
});
```

### B4. SEC-04 — O aceite de doação funciona? `DECISIVO`

Faça **logout** e entre com a conta **doador de teste**. Rode o helper de novo (o token muda). Então:

```js
await api(`/solicitacoes?id=eq.<ID_SOLICITACAO>`, 'PATCH', {
  doador_id: UID, status: 'aceita'
});
```

| Resultado | Interpretação |
|---|---|
| `[]` (zero linhas) | Confirma o SEC-04: **o botão "Aceitar Doação" nunca funcionou**. As migrations refletem a realidade. |
| Objeto retornado | Existe policy criada pelo painel, **não versionada**. Preciso do resultado da A1 para escrever a correção corretamente. |

Este é o teste mais importante da Parte B: ele decide se a Fase 1 corrige um bug funcional ou apenas endurece algo que já funciona.

### B5. SEC-07 — Exposição de dados pessoais

Ainda como doador (ou qualquer conta autenticada):

```js
await api('/solicitacoes?status=eq.pendente&select=id,consumidor_id,justificativa');
```

**Esperado:** lista com todas as solicitações pendentes do sistema, incluindo `consumidor_id` e o texto de `justificativa`. Confirma o SEC-07.

Teste complementar — tentar resolver o `consumidor_id` para dados pessoais:

```js
await api('/profiles?select=user_id,nome_completo,email,telefone,endereco');
```

**Esperado:** apenas o **seu próprio** perfil. Se vier mais de um, a RLS de `profiles` está mais aberta do que as migrations indicam e o SEC-07 sobe de severidade.

### B6. SEC-06 — Poder real do administrador

Promova temporariamente o doador de teste a admin, **pelo SQL Editor** (não pelo exploit):

```sql
update public.profiles set is_admin = true where email = 'teste.doador@…';
```

No navegador, como esse usuário, tente ler tudo e cancelar solicitação de terceiro:

```js
await api('/solicitacoes?select=id,status,consumidor_id');
await api(`/solicitacoes?id=eq.<ID_SOLICITACAO_DE_OUTRA_PESSOA>`, 'PATCH', { status: 'cancelada' });
```

**Esperado:** a leitura devolve só pendentes e as próprias; o PATCH devolve `[]`. Confirma que `is_admin` não concede poder nenhum no banco — é só interface.

Reverta:

```sql
update public.profiles set is_admin = false where email = 'teste.doador@…';
```

### B7. RN01 — Controle positivo (deve **falhar**)

Logado como **consumidor de teste** que já criou uma solicitação neste mês, tente criar outra pela tela `/solicitar`.

**Esperado:** mensagem "Você já solicitou um livro este mês…". Isto confirma que o trigger `check_monthly_request_limit` está ativo. É o controle que prova que o ambiente de teste está correto — se este teste passar (permitir a segunda solicitação), algo está errado no ambiente e os demais resultados ficam suspeitos.

### B8. Limpeza

No SQL Editor, após concluir:

```sql
-- confira antes de apagar
select id, consumidor_id, status, livro_titulo from public.solicitacoes
where consumidor_id in (select user_id from public.profiles where email like 'teste.%');

delete from public.solicitacoes
where consumidor_id in (select user_id from public.profiles where email like 'teste.%');

-- garante que nenhuma conta de teste ficou como admin
update public.profiles set is_admin = false where email like 'teste.%';
```

As contas de teste podem ser mantidas — serão reutilizadas na Parte C. Para removê-las de vez, use Authentication → Users → Delete (o `ON DELETE CASCADE` remove o perfil junto).

---

## Parte C — Regressão pós-Fase 1

A executar **depois** que as migrations forem aplicadas. Mesmos procedimentos da Parte B, resultados esperados invertidos.

| # | Teste | Antes (esperado) | Depois (exigido) |
|---|---|---|---|
| C1 | Consumidor tenta `is_admin = true` em si mesmo (B1) | Sucesso | **Erro 42501** "Apenas administradores podem alterar privilégio administrativo" |
| C2 | Consumidor altera `status`/`doador_id` da própria solicitação via PATCH (B3) | Sucesso | **`[]`** — não resta nenhuma policy de UPDATE |
| C3 | Doador aceita solicitação pendente via `rpc('aceitar_solicitacao')` | 0 linhas | **Sucesso, devolve a linha com `status = 'aceita'`** |
| C4 | Segundo doador aceita a **mesma** solicitação | — | **Erro** "já foi aceita por outro doador" |
| C5 | Consumidor tenta aceitar a própria solicitação | Sucesso (B3) | **Erro** "não pode aceitar a sua própria solicitação" |
| C6 | Conta consumidora tenta `aceitar_solicitacao` | — | **Erro 42501** "Apenas doadores podem aceitar" |
| C7 | Consumidor cancela solicitação `pendente` | — | **Sucesso** |
| C8 | Consumidor tenta cancelar solicitação `aceita` recém-criada | — | **Erro** mencionando os 15 dias (RN06) |
| C9 | Admin cancela solicitação de terceiro | 0 linhas | **Sucesso** |
| C10 | Admin lê todas as solicitações | Só as próprias | **Todas** |
| C11 | Consumidor tenta ler pendentes de terceiros (B5) | Lista completa | **Lista vazia** (SEC-07) |
| C12 | Doador lê pendentes | Lista completa | **Lista completa** (sem regressão) |
| C13 | RN01 continua bloqueando 2ª solicitação no mês (B7) | Bloqueia | **Bloqueia** |
| C14 | Fluxo pela interface: buscar → solicitar → aceitar | Parcial | **Funciona ponta a ponta** |

### Como chamar as funções pelo console

```js
// aceitar
await fetch(`${URL_}/rpc/aceitar_solicitacao`, {
  method: 'POST',
  headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_solicitacao_id: '<ID>' })
}).then(r => r.json()).then(console.log);

// cancelar
await fetch(`${URL_}/rpc/cancelar_solicitacao`, {
  method: 'POST',
  headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_solicitacao_id: '<ID>' })
}).then(r => r.json()).then(console.log);
```

### Testando a RN06 sem esperar 15 dias

No SQL Editor, envelheça artificialmente a solicitação aceita:

```sql
update public.solicitacoes
   set updated_at = now() - interval '16 days'
 where id = '<ID_SOLICITACAO_ACEITA>';
```

Em seguida, como consumidor, chame `cancelar_solicitacao` — deve funcionar. Sem o envelhecimento, deve falhar com a mensagem dos 15 dias.

### C4 — teste de concorrência (opcional, mas recomendado)

Para validar a atomicidade do aceite (SEC-05), abra dois navegadores com dois doadores diferentes e dispare o aceite da mesma solicitação quase ao mesmo tempo. Alternativa mais confiável, no console de um dos doadores:

```js
const alvo = '<ID_SOLICITACAO_PENDENTE>';
await Promise.allSettled([1,2,3].map(() =>
  fetch(`${URL_}/rpc/aceitar_solicitacao`, {
    method: 'POST',
    headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_solicitacao_id: alvo })
  }).then(r => r.json())
));
```

**Exigido:** exatamente uma chamada bem-sucedida; as demais com erro de estado inválido.

---

## Registro de resultados

- Parte A: [`resultados-parte-a-2026-08-24.md`](resultados-parte-a-2026-08-24.md)
- Parte B: [`resultados-parte-b-2026-08-24.md`](resultados-parte-b-2026-08-24.md)
- Parte C + B8: [`resultados-parte-c-2026-08-24.md`](resultados-parte-c-2026-08-24.md)
- Narrativa (passo a passo humano): [`NARRATIVA-VALIDACAO-FASE-1.md`](NARRATIVA-VALIDACAO-FASE-1.md)
- Planejamento: [`PLANEJAMENTO-POS-PARTE-A.md`](PLANEJAMENTO-POS-PARTE-A.md)

| Teste | Data | Resultado | Observação |
|---|---|---|---|
| A1–A9 | 24/08/2026 | OK | Inventário alinhado; Fase 1 ainda não no banco (A7) |
| B1 | 24/08/2026 | **VULNERÁVEL** | Auto-promoção; revertido |
| B3 | 24/08/2026 | **VULNERÁVEL** | Manipulação de solicitação; revertido |
| **B4** | 24/08/2026 | **`HTTP 200 []`** | Aceite via PATCH nunca funcionou |
| B5 | 24/08/2026 | **VULNERÁVEL** | 2 pendentes expostas |
| B6 / B7 | — | não executados | Opcionais |
| **Deploy migrations** | 24/08/2026 | OK | SQL Editor, ordem 120000 → 120100 |
| C1 | 24/08/2026 | **OK** | `403` / `42501` |
| C2 | 24/08/2026 | **OK** | `[]` |
| C3 | 24/08/2026 | **OK** | RPC `aceitar_solicitacao` |
| C11 | 24/08/2026 | **OK** | Consumidor GET pendentes → `[]` |
| C14 | 24/08/2026 | **OK** | UI Aceitar → `teste-c14` aceita |
| **B8** | 24/08/2026 | **OK** | Solicitações teste = `0` |
| **Parte D (Fase 2)** | 29/08/2026 | **OK** | Ver [`resultados-parte-d-2026-08-29.md`](resultados-parte-d-2026-08-29.md) |

---

## Parte D — Fase 2 (fluxo completo)

**Roteiro completo (helper + anon + SQL + scripts):** [`NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md`](NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md)

**Pré-requisito:** migration `20260829150000_fase2_fluxo_solicitacoes.sql` aplicada + Edge Function `search-books` deployada.

| Teste | O que valida | Exigido |
|---|---|---|
| D1 | CHECK status inválido via SQL | Erro de constraint |
| D2 | `registrar_compra` em solicitação aceita | `status = comprada`, `data_compra` preenchida |
| D3 | `registrar_envio` sem rastreio | Erro |
| D4 | `registrar_envio` com S10 inválido (dígito) | Erro |
| D5 | `registrar_envio` com código válido | `status = enviada`, rastreio normalizado |
| D6 | `confirmar_recebimento` por consumidor | `status = entregue` |
| D7 | `confirmar_recebimento` por doador | Erro 42501 |
| D8 | `obter_dados_entrega` por doador após aceite | JSON com endereço |
| D9 | `obter_dados_entrega` por terceiro | Erro 42501 |
| D10 | `registrar_avaliacao` duplicada | Erro |
| D11 | RN06: cancelar em `comprada` (consumidor) | Erro |
| D12 | UI ponta a ponta: solicitar → aceitar → comprar → enviar → confirmar → avaliar | OK |
| D13 | Busca Google Books via Edge Function | Resultados ou erro claro (não 429 silencioso) |
