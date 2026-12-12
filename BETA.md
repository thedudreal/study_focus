# Beta fechada do StudyFocus

## Decisão de uso

A fase inicial é uma beta fechada para o mantenedor e colegas convidados.
Não é lançamento público, não terá monetização nesta fase e não autoriza
redistribuição aberta de provas ou questões. Se o acesso for aberto ao
público, as licenças precisam ser buscadas e registradas antes.

Regras mínimas da beta:

- acesso somente autenticado e por convite/allowlist;
- visitante anônimo desativado ou sem acesso ao banco real de questões;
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

Ainda não há URL de beta confirmada neste repositório nem configuração de
hosting frontend versionada. Não inventar deploy sem acesso às contas.

### Contas e ambientes

- [ ] Conta Convex do mantenedor, com deployment separado para beta/produção.
- [ ] Conta de hosting frontend escolhida pelo mantenedor.
- [ ] Repositório conectado ao hosting, com branch de beta definida.
- [ ] Domínio ou subdomínio privado da beta, se desejado.
- [ ] Lista inicial de colegas convidados e regra de allowlist.

### Variáveis e segredos

Configurar nos painéis, nunca commitar valores reais:

- Frontend público: `VITE_CONVEX_URL`.
- Frontend opcional de monitoramento/integração: `VITE_VLY_APP_ID` e
  `VITE_VLY_MONITORING_URL`, somente se essa integração continuar em uso.
- Convex/CLI local: `CONVEX_DEPLOYMENT`.
- Convex Auth: `CONVEX_SITE_URL` apontando para a origem real da beta e
  variáveis exigidas pela configuração atual de autenticação.
- Integrações server-side somente se forem usadas: chave de busca de gabarito
  e credenciais do gateway de e-mail/integração. Sem uso, não configurar.
- Rotacionar qualquer credencial que já tenha sido exposta fora do cofre e
  remover arquivos sensíveis do repositório e do histórico com confirmação
  específica do mantenedor. `.gitignore` não apaga histórico.

### Build e deploy

- [ ] Instalar dependências com lockfile consistente. Hoje `package.json` e
      `package-lock.json` estão fora de sincronia para instalação limpa.
- [ ] Rodar codegen Convex com o deployment de desenvolvimento/beta.
- [ ] Rodar testes unitários.
- [ ] Rodar typecheck e build após o codegen.
- [ ] Corrigir ou aceitar explicitamente os erros de lint preexistentes.
- [ ] Publicar funções Convex no deployment da beta.
- [ ] Build do frontend com `npm run build` ou comando equivalente do hosting.
- [ ] Publicar frontend e apontar `VITE_CONVEX_URL` para o deployment certo.
- [ ] Configurar origens/redirects de autenticação para o domínio da beta.
- [ ] Criar o primeiro usuário, promover admin por procedimento controlado e
      testar que usuário comum não acessa painel/importação.
- [ ] Seed somente com conteúdo `[DEMO]` rotulado, se necessário. Não semear
      questões reais no repositório nem em ambiente público.

### Smoke tests obrigatórios

- [ ] Usuário não convidado não acessa questões reais.
- [ ] Login/logout e retorno para a rota original funcionam.
- [ ] Sessão imediata só mostra correção depois de responder aquela questão.
- [ ] Questão corrente não respondida não recebe gabarito no payload.
- [ ] Simulado/prova não mostra acerto, letra, explicação ou contagens antes
      da finalização.
- [ ] Re-responder antes do fim atualiza a resposta final sem duplicar efeitos.
- [ ] Finalizar duas vezes não duplica tentativa, XP, erros ou contagem diária.
- [ ] Revisão após o fim não revela gabarito de questão não respondida.
- [ ] Histórico não vaza resultado de prova em andamento.
- [ ] Ranking exige autenticação e não exibe e-mail.
- [ ] Admin importa PDF em ambiente controlado; questão sem gabarito válido
      fica bloqueada e nada publica automaticamente.
- [ ] Questão com gabarito provisório ou licença pendente não vira pública.
- [ ] Backup/export da beta fica fora do GitHub público.
