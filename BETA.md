# Beta fechada do StudyFocus

## Decisão de uso

A fase inicial é uma beta fechada para o mantenedor e colegas convidados.
Não é lançamento público, não terá monetização nesta fase e não autoriza
redistribuição aberta de provas ou questões. Se o acesso for aberto ao
público, as licenças precisam ser buscadas e registradas antes.

Regras mínimas da beta:

- acesso somente autenticado e por convite/allowlist;
- login por e-mail e senha, sem entrada anônima e sem OTP dependente de gateway externo;
- nenhum link público, compartilhável ou indexável para questões reais;
- PDFs, banco de questões, backups e exports fora do GitHub público;
- fonte, URL de origem e licença registrados por prova, com licença
  `pending` até verificação documental;
- questões reais somente em ambiente privado/fechado enquanto a licença
  estiver pendente;
- logs e analytics sem enunciados, gabaritos ou dados pessoais desnecessários.

`robots.txt`, `noindex` e URL difícil de adivinhar não são controle de acesso.
A proteção precisa estar no backend e nas queries/mutations.

## O que já foi corrigido no P0

- `getQuestion` não aceita pedido de gabarito do cliente e não devolve letra
  nem explicação ao usuário comum.
- Sessão em feedback imediato só revela correção da questão já respondida.
- Modo prova não devolve acerto, letra, explicação nem contagens antes do fim.
- Revisão detalhada só existe após término e questão não respondida continua
  sem gabarito.
- Modo prova grava a resposta no snapshot durante a prova e persiste
  tentativa, XP, erros, contagem diária e estatísticas uma única vez na
  finalização. Finalizar de novo é idempotente.
- Funções internas de PDF, contribuições e busca de gabarito foram convertidas
  para funções internas do Convex quando chamadas só pelo servidor.
- Parser preserva `correctLetter` e `keySource`; gabarito ausente, conflitante
  ou fora das alternativas não é inventado e bloqueia o avanço.
- Publicação bloqueia gabarito provisório ou apenas extraído do documento e
  fonte vinculada não verificada. `draft -> published` direto foi removido.

## Teste local UNESP 2026, 1ª fase

Teste feito localmente com a prova e o gabarito correspondentes, sem gravar
em produção e sem publicar questões. Licença não foi tratada como verificada.

- Prova: 40 páginas, 90.192 caracteres extraídos, 90 questões detectadas,
  números únicos de 1 a 90.
- Gabarito: 1 página, 90 respostas lidas, 0 conflitos.
- Alternativas: 85 questões com 5 alternativas; 5 com 0 alternativas
  detectadas: 16, 19, 68, 89 e 90.
- Gabarito associado a 85 questões. As outras 5 ficaram sem associação porque
  as alternativas não foram parseadas, não porque a letra foi inventada.
- Ordem extraída não é sequencial, efeito do layout em duas colunas.
- 31 questões têm alternativa terminando em hífen, sinal de continuação
  deslocada para o enunciado.
- 39 enunciados carregam rodapé da prova.
- 6 enunciados carregam marcadores `(A)` a `(E)` inline.
- Há 47 objetos de imagem em 21 páginas. Imagens, gráficos, tabelas e
  fórmulas ainda não são extraídos nem vinculados às questões.
- O parser marcou só 5 questões como `needsReview`, mas amostras das questões
  1, 30 e 60 mostram texto quebrado apesar de 5 alternativas. Logo,
  `needsReview=false` hoje não significa qualidade publicável.
- Contexto compartilhado não é preservado de forma confiável. Exemplo: o
  texto-base das questões 1 a 5 não acompanha cada questão parseada.

Conclusão: o parser reconhece a estrutura geral da UNESP, mas não entende o
layout. Antes de importar em volume, é preciso extração por posição/coluna,
remoção de cabeçalho/rodapé, reconstrução de continuações, contexto
compartilhado, imagens/tabelas/fórmulas e revisão humana amostral por edição.

### Categorização possível neste teste

Confiável a partir dos metadados e do pareamento dos arquivos: instituição,
ano, fase, número da questão, página inicial e gabarito oficial associado
quando as alternativas foram parseadas.

Apenas provável, exigindo revisão: disciplina por faixa/conteúdo. O texto
extraído não trouxe cabeçalhos de disciplina confiáveis por questão.

Não confiável sem revisão humana ou classificador validado: área, tema,
subtema, habilidade, dificuldade e pré-requisitos. Classificação específica
deve guardar confiança, origem da sugestão, revisor e estado de revisão;
sugestão automática não pode virar taxonomia definitiva sozinha.

## Futuro modo treino/observação sem gabarito

Objetivo: acumular muitas questões categorizadas para análise e treino antes
do lançamento, sem fingir correção quando ainda não há gabarito confiável.

Desenho seguro:

1. Questões importadas nascem `draft` ou `review`, com visibilidade
   `private` ou `beta_closed`, nunca públicas por padrão.
2. Criar `answerKeyStatus`: `missing`, `pending`, `provisional_internal`,
   `confirmed_official` e `annulled`. `correctLetter` deve poder ser nulo
   enquanto não houver gabarito confirmado. Hoje o schema exige string, então
   isso ainda precisa de migration; letra provisória não é substituto aceitável
   para correção do aluno.
3. No modo observação, o aluno pode ler, marcar, anotar e salvar a resposta
   pessoal, com data, versão da questão e tempo gasto.
4. Sem gabarito confirmado: sem acerto/erro, sem explicação corretiva, sem XP,
   sem ranking, sem caderno de erros por acerto e sem desempenho de acerto.
   Métricas permitidas: cobertura, tempo, confiança declarada, marcações e
   distribuição de respostas agregada para revisão editorial.
5. Quando o gabarito oficial for confirmado, a correção futura deve ser uma
   ação explícita e versionada. Não reescrever silenciosamente histórico,
   XP ou ranking retroativo sem regra publicada para a beta.
6. Taxonomia específica deve ter campos de confiança e proveniência:
   sugestão automática, revisão humana, revisor, data e estado. Baixa
   confiança fica fora de filtros definitivos ou aparece como sugestão.
7. Fonte e licença pendentes bloqueiam publicação aberta. Na beta fechada,
   continuam registradas como pendentes e limitam visibilidade.
8. Promoção para `published` exige, ao mesmo tempo: texto revisado,
   alternativas completas, contexto/imagens necessários, gabarito confirmado,
   taxonomia revisada e licença compatível com o nível de acesso.

## Checklist para colocar a beta no ar

Projeto Convex da beta: `study-focus-beta`. A Vercel hospeda o frontend e o
build publica o backend Convex junto, usando `vercel.json` versionado:

```text
npx convex deploy --cmd 'npx convex codegen && npm run build' --cmd-url-env-var-name VITE_CONVEX_URL
```

Não há URL de beta confirmada neste repositório. Não inventar deploy nem
deployment sem acesso às contas.

### 1. Chave de deploy do Convex

1. No Convex, abra o projeto `study-focus-beta`.
2. Selecione o deployment **Production**. Neste projeto separado, ele é o
   ambiente principal da beta fechada.
3. Vá em **Settings > Deploy keys**.
4. Gere uma chave chamada `vercel-beta`.
5. Copie a chave somente para colar no painel da Vercel. Nunca cole a chave
   em chat, issue, commit, arquivo `.env` versionado ou documento.
6. Se uma chave for exposta em qualquer lugar, revogue-a no Convex e gere
   outra antes de continuar.

### 2. Projeto e variável na Vercel

1. Crie/importe o projeto Vercel a partir do repositório
   `thedudreal/study_focus`, branch `main`, raiz do repositório.
2. Não altere o build command manualmente se o `vercel.json` já estiver na
   branch: ele instala com `npm ci`, publica o Convex, injeta
   `VITE_CONVEX_URL` no build do Vite e usa `dist` como saída.
3. Em **Settings > Environment Variables**, crie:
   - Nome: `CONVEX_DEPLOY_KEY`
   - Valor: a chave Production gerada no passo anterior
   - Tipo: sensível/encrypted, conforme a opção do painel
   - Ambiente: **Production** somente
4. Não cadastre a chave para Preview/Development sem um deployment Convex
   separado para esses ambientes. Preview da Vercel não deve publicar no
   backend principal da beta por acidente.
5. Faça o primeiro deploy de Production somente depois de cadastrar a
   variável. Se o build falhar, leia o log sem colar segredos em chat.

### 3. URL do site e chaves do Convex Auth

O deployment novo precisa de `SITE_URL` e das chaves de assinatura do Convex
Auth antes do primeiro login real. Depois que a Vercel entregar a URL real
da beta, o mantenedor, autenticado na CLI do Convex e dentro do repositório,
executa uma única vez:

```bash
npx @convex-dev/auth --prod --web-server-url https://nome-da-beta.vercel.app
```

Troque o exemplo pela origem exata da beta, sem caminho no final. O setup
oficial grava `SITE_URL` e gera as chaves de assinatura no deployment
Production. Não copie valores de chave para chat, repo ou documento.

Se o setup perguntar se deve sobrescrever chaves já existentes depois que
houver usuários, responda **não**, salvo em uma rotação planejada: trocar as
chaves invalida sessões/tokens existentes. Não altere `CONVEX_SITE_URL`
manualmente; ela representa a origem HTTP do próprio deployment Convex.
Se trocar domínio, atualize `SITE_URL` e faça um novo deploy.

### 4. Primeiro admin

1. Abra a URL da beta e crie a primeira conta com e-mail e senha pela tela
   **Criar conta na beta**. Ela nascerá pendente; isso é esperado.
2. No painel do Convex, com acesso de dono do deployment, execute a função
   interna `access:promoteFirstAdmin` informando o mesmo e-mail cadastrado.
   Alternativa pela CLI autenticada do mantenedor:

   ```bash
   npx convex run --prod access:promoteFirstAdmin '{"email":"seu@email.com"}'
   ```

3. Essa função é interna, não pode ser chamada pelo navegador e se recusa a
   rodar se já existir outro admin. Não há e-mail ou senha de admin no repo.
4. Recarregue a beta. A conta deve entrar aprovada e ver **Admin da beta** no
   menu da conta.

### 5. Aprovar colegas

1. Cada colega cria conta com nome, e-mail e senha.
2. Ele verá **Acesso aguardando aprovação** e não acessará questões,
   sessões, ranking, favoritos, erros ou importação.
3. O admin abre **Admin da beta > Usuários da beta** e aprova somente quem
   foi convidado.
4. Recusar ou devolver para pendente revoga o acesso nas queries e mutations
   do backend, não apenas na interface.
5. Não compartilhe conta de admin. Cada colega usa a própria conta.

### Validação já feita localmente

- [x] Lockfile consistente e `npm ci` validado.
- [x] Testes unitários existentes e regra de aprovação da beta.
- [x] Lint limpo antes desta etapa; repetir após o diff final.
- [ ] Codegen, typecheck e build completos com o deployment
      `study-focus-beta`. Sem `src/convex/_generated`, build local completo
      continua bloqueado.
- [ ] Deploy real Convex + Vercel.
- [ ] Login real, primeiro admin e aprovação de um colega.

### Smoke tests obrigatórios

- [ ] Visitante deslogado não acessa questões, exames, taxonomia ou ranking.
- [ ] Conta recém-criada fica pendente e não acessa questões reais.
- [ ] Admin aprova um colega e o acesso libera após recarregar.
- [ ] Admin recusa/devolve para pendente e o acesso fecha no backend.
- [ ] Login/logout com e-mail e senha funcionam; senha errada mostra erro claro.
- [ ] Não existe entrada anônima nem código por e-mail na tela de login.
- [ ] Usuário comum aprovado não acessa painel/importação admin.
- [ ] Sessão imediata só mostra correção depois de responder aquela questão.
- [ ] Questão corrente não respondida não recebe gabarito no payload.
- [ ] Simulado/prova não mostra acerto, letra, explicação ou contagens antes
      da finalização.
- [ ] Re-responder antes do fim atualiza a resposta final sem duplicar efeitos.
- [ ] Finalizar duas vezes não duplica tentativa, XP, erros ou contagem diária.
- [ ] Revisão após o fim não revela gabarito de questão não respondida.
- [ ] Histórico não vaza resultado de prova em andamento.
- [ ] Ranking exige usuário aprovado e não exibe e-mail.
- [ ] Admin importa PDF em ambiente controlado; questão sem gabarito válido
      fica bloqueada e nada publica automaticamente.
- [ ] Questão com gabarito provisório ou licença pendente não vira pública.
- [ ] Backup/export da beta fica fora do GitHub público.
