# CHANGELOG.md
# Hope Design System: histórico de mudanças

Formato definido em `GOVERNANCE.md` (seção 3). Este arquivo é o changelog separado previsto lá, para não inflar o `DESIGN.md`. Fica em `portfolio/design-organization`, junto com os demais `.md` do Hope.

---

## v2.24.0 · 2 de dezembro de 2026 · Bar row empilhado, Chart com Badge e os gráficos do Cloud Cost (MINOR)

**Versão escolhida: MINOR (2.23.0 para 2.24.0), confirmada pelo Renan.** Cláusula da seção 3 do `GOVERNANCE.md` (v1.9), em "MINOR (v1.X.0)": "Expansão de escala (mais tamanhos, mais variantes)". Correspondência literal para a variante nova `Layout=Stacked` do Bar row: o Figma passou a ter 22 variantes (11 valores de Fill por Layout Inline e Stacked), do mesmo modo que o Menu item na v2.14.0 (de 7 para 10 variantes, MINOR). O slot do Badge no cabeçalho do Chart e a troca dos gráficos do case Cloud Cost não têm cláusula literal; entram junto, na mesma MINOR. Não entra componente novo e não entra token novo.

**Fatos do Figma (informados pelo chat de design, que leu o Figma; o agente de código não leu e não conferiu)**
- Bar row: 22 variantes, 11 valores de Fill por Layout Inline e Stacked. A propriedade `Value` é uma só para todas as variantes, então as variantes Stacked do Figma ainda mostram "4 of 10" como texto padrão, enquanto o código mostra só o número e guarda " of 10" num `visually-hidden`. Diferença conhecida, registrada nos docs (lacuna `bar-row-value-text-default`), não corrigida. No Stacked do Figma o texto do valor ocupa o próprio conteúdo, alinhado ao fim, com largura mínima de 16.
- Chart (`2686:2`): o cabeçalho tem uma linha de título (horizontal, espaço entre, itens centralizados, gap 12) com o título (ocupa a largura) e uma instância de Badge Small Neutral (ocupa o próprio conteúdo), e a descrição embaixo. Propriedade nova `Show badge` (padrão ligado); o rótulo de exemplo é "10 respondents". O rodapé é opcional, alinhado à esquerda, e o exemplo é "Note or source, for example: Source: user survey.". O Chart expõe 8 linhas e o espécime mostra 5. No Badge Small a propriedade `Label` não controla o texto (o nó de texto não está ligado a ela); é um problema do Badge, registrado nos docs como lacuna (`chart-badge`), não tratado aqui.

**Alterado**
- `css/components/bar-row.css`: o modificador `.bar-row--stacked` espelha o `Layout=Stacked` e força o layout empilhado em qualquer largura: rótulo na linha 1 (largura total, quebra), trilho e valor na linha 2 com `--space-3` entre eles, `--space-1` entre as linhas, sem `min-height`, e 16 entre as linhas do Chart (`--space-4` menos `--space-2`, sobre o gap de 8). A regra que antes era o teste do Prompt 62 (`@container (width < 420px)`, só no código) continua ligando o mesmo layout sozinha. Os dois gatilhos mudam as mesmas custom properties: `--bar-row-stacked` (número, 0 ou 1) e duas palavras-chave que o `calc()` não produz, `--bar-row-wrap` e `--bar-row-value-align`; cada valor numérico empilhado fica escrito uma vez, nas regras base, como `calc()` sobre `--bar-row-stacked`. Os 420px, os 4px e os 16px continuam sem conferência no Figma e a divergência segue `pending`.
- Caixa do valor (regra de componente): no layout em linha continua 64 fixos com o texto no início, então o uso atual de "8 of 10" não muda. No empilhado a caixa tem a largura do conteúdo, com `min-width` de `2ch` (18,81px a 13px Medium; um e dois dígitos têm a mesma caixa, então as pontas das barras se alinham) e o texto no fim: o número fica na borda direita do conteúdo do cartão e a barra termina 12px antes dele. O Figma tem mínimo de 16 (2,8px de diferença, `pending`). Uma linha empilhada que mostre "4 of 10" por extenso tem caixa mais larga que a de um número só, e as pontas das barras variam até 4,5px.
- `css/components/chart.css`: `text-align: start` no `.chart` (não herda mais o centro de `.cs-figure`). O cabeçalho passa a ser uma linha que quebra (`flex-wrap`): o título (`flex: 1 1 0`, encolhe e quebra), o Badge opcional no fim da linha e a descrição em linha própria. O Badge é o Badge existente (`badge badge--neutral badge--sm`), sem estilo próprio do Chart; `.chart__badge` só o posiciona (`flex: none`, `white-space: nowrap`, `margin-inline-start: auto`) e o centraliza na primeira linha do título com margem vertical negativa calculada com tokens (o Badge Small tem 25,6 e a linha do título 22,4). A ordem no DOM é título, Badge, descrição, então um leitor de tela ouve "título, 10 respondents" e depois a descrição, enquanto o Badge aparece no canto superior direito. Um Chart sem Badge renderiza exatamente como antes (medido: cabeçalhos idênticos com título e descrição, só título e só descrição); sem título o Badge fica no fim da própria linha. O rodapé não mudou no componente: opcional, alinhado ao início, e guarda uma nota ou a fonte, não o número de respondentes.
- `css/components/cs-figure.css` (regra só do case, não é característica do componente): `.cs-figure .chart { max-width: none }` (o Chart preenche a coluna de 796; o padrão do componente continua 640). Não há regra de texto só do case: na página do Cloud Cost a descrição do Chart usa o Body sm do próprio componente (13px, line height 160%), como no Figma.
- `case-studies/cloud-cost-intelligence.html`: os quatro gráficos de pesquisa são `Chart` em vez de PNG. Os PNGs, mais o duplicado `finding-tools-light-1.png`, estão em `archive/cloud-cost-charts/` (a pasta continua acessível por URL; o Vercel serve a raiz). O `h3` da seção é o título do Chart (mantidos a tag e o `id`: `finding-respondents`, `finding-prior-tools`, `finding-competitors`, `finding-expectations`), o parágrafo que ficava acima é a descrição (mesmas palavras), o Badge "10 respondents" fica no cabeçalho e não há rodapé. Cada figura tem `aria-labelledby` apontando para o `h3`, então o texto do Badge não entra no nome da figura. Todas as linhas usam `.bar-row--stacked`, o valor mostra só o número e guarda " of 10" em `visually-hidden`. Ordem decrescente, empates na ordem original; erro de digitação do gráfico de expectativas corrigido ("to make confirm" para "to confirm"). O gráfico de recursos tem 9 linhas. A frase "Respondents could select more than one." não entrou: `survey-setup.png` não mostra a pergunta como de resposta múltipla.
- Docs: `docs/components/chart.html` regerado (exemplo com título, Badge, descrição, linhas inclusive duas empilhadas, uma delas com "10", e rodapé); `components-content.json` (propriedades `Show badge` e `Badge label`, `Layout` do Bar row, lacunas `bar-row-value-box`, `bar-row-value-text-default`, `chart-badge`, `chart-text-align`, `chart-first-use`) e `components-map.json` (chave extra `layouts` no Bar row). `DESIGN.md` e o cabeçalho do `css/tokens.css` na versão 2.24.0; `css/hope.css` reconstruído (67 fontes).

**Valores do Cloud Cost**
- Os valores dos quatro gráficos são uma leitura em pixels dos PNGs originais, arredondados para a contagem inteira mais próxima de 10 respondentes (aprovado pelo Renan). Não há dados brutos da pesquisa. A escala é comum (1 de 10 é 10%, 2 de 10 é 20%, e assim por diante), em `.bar-row--fill-10` a `--fill-90`.

**Correções do texto anterior (sem reescrever a v2.23.0)**
- A v2.23.0 diz que nenhuma página do site usa Bar row ou Chart; isso deixou de ser verdade: o case Cloud Cost usa desde esta versão. O texto da v2.23.0 fica como está.
- A v2.23.0 e o `DESIGN.md` diziam "até 8 linhas" e, depois, "o espécime do Figma mostra 8". O certo é: o Figma expõe 8 linhas e o espécime mostra 5; o CSS não limita (a página do Cloud Cost usa 9). Corrigido nos comentários do `chart.css`, no `DESIGN.md` e nos docs.
- O layout empilhado deixou de ser "só no código, ainda não existe no Figma": o Figma tem `Layout=Stacked`. O limite automático de 420px segue só no código.

**Contagem de variantes**
- O inventário `docs/data/figma-components-inventory.json` foi atualizado pelo Renan em 2/12/2026 (Bar row com 22 variantes, propriedade `Layout` com Inline e Stacked, e `Show badge` no Chart). Com isso, o `components-map.json` e o `components-code-notes.json` passam a contar 22 variantes de Bar row (as 11 em linha e as 11 `.bar-row--stacked.bar-row--fill-N`, todas com CSS); a chave extra `layouts` do mapa saiu, porque as entradas já dizem o layout. O inventário não foi tocado por esta entrega.

**Medido (Chromium, `case-studies/cloud-cost-intelligence.html` e `docs/components/chart.html`)**
- Badge: 97,7 por 25,59px, 11px, padding 3px 7px, iguais à página do Badge; borda direita igual à borda do conteúdo do cartão; centralizado na primeira linha do título (sem diferença de posição). Chart de 796,4 contra a coluna de 796,4. A 320 os títulos mais compridos quebram em 3 linhas (a coluna do título tem 114,3px); nenhuma alternativa foi implementada.
- Fora das quatro figuras, 504 elementos, em 1366 e 390, Light e Dark: 0 diferenças de estilo computado. O outline de títulos (65) e o sumário lateral (10 links) são idênticos ao HEAD.
- `docs:check`: 0 erros. `design:lint`: 0 erros, 78 avisos, 1 informação. axe-core a 1366 e 390 em Light e Dark: igual ao HEAD (`link-in-text-block`, e `.case-lead__text > a` no Dark).

**Não verificado**
- Firefox, Safari, aparelho real e leitor de tela. `:has` não é usado; o `calc()` com `ch`, `max-content` e `%` e a container query foram testados só no Chromium. O Figma não foi lido nem alterado pelo agente de código.

## v2.23.0 · 2 de dezembro de 2026 · Bar row e Chart (MINOR)

**Versão escolhida: MINOR (2.22.4 para 2.23.0).** Cláusula da seção 3 do `GOVERNANCE.md` (v1.9), em "MINOR (v1.X.0)": "Novo componente entra no DESIGN.md". Correspondência literal; nenhuma leitura por analogia. Bar row e Chart entram na mesma versão (decisão do Renan, 2/12/2026). Nenhum número D foi usado. `GOVERNANCE.md`, o inventário do Figma e `docs/case/decisoes-hope.md` não foram alterados. Nenhum token foi criado.

**Decisões do Renan (2/12/2026)**
- Semântica: só texto. O percentual é escrito ao lado da barra; a barra é decorativa e leva `aria-hidden="true"`. Nada de `role="meter"` nem de `<progress>`.
- Preenchimento: qualquer valor pela custom property `--bar-value` (número de 0 a 100, sem degraus).
- Dark: adiado. O preenchimento do Dark não foi desenhado nem ajustado; fica como `TODO dark mode` no `DESIGN.md`.
- O preenchimento usa `Anchor/anchor` (`--color-anchor`), como no Figma e na D-78, e não `--color-bg-brand-default`.

**Fatos do Figma (Core, página Chart, lidos pelo Claude em 2/12/2026; não conferidos aqui)**
- Bar row (`2685:58`, Fill=40 é o padrão): linha horizontal de 32 de altura, itens centralizados, gap `Spacing/space-3` (12), sem padding nem preenchimento. Rótulo de 200, `Body/Regular/body-sm`, `Text/Default/Default`, à esquerda. Trilho com o resto da largura, 24 de altura, `Radius/radius-xs`, `Border/Default/Default`. Barra de 24 de altura, `Radius/radius-xs` nos quatro cantos, `Anchor/anchor`, largura em percentual do trilho (Fill=40 é 121,6 de 304; Fill=100 é 304). Valor de 64, `Body/Medium/body-sm medium`, `Text/Default/Default`, à esquerda. Sem transição e sem hover.
- Chart (`2686:2`, largura 640): card vertical, padding `Spacing/space-6` (24), gap `Spacing/space-4` (16), `Background/Default/Default`, borda de 1px `Border/Default/Default` incluída no layout, `Radius/radius-md` (12), sem sombra. Cabeçalho com gap `Spacing/space-1` (4): título `Heading/H3` em `Text/Default/Default` e descrição opcional em `Body/Regular/body-sm`, `Text/Default/Secondary`. Linhas com gap `Spacing/space-2` (8), no máximo 8 (as de 6 a 8 ficam ocultas na instância padrão). Rodapé opcional em `Body/Regular/body-xs`, `Text/Default/Tertiary`.

**Alterado**
- `css/components/bar-row.css` (novo): `.bar-row`, `__label`, `__plot`, `__bar`, `__value`. A barra tem `width: calc(var(--bar-value) * 1%)` e `--bar-value` começa em 0, então 0 desenha uma barra de largura zero. As classes `.bar-row--fill-0` a `--fill-100` só ajustam `--bar-value` para os onze valores do Figma. Elas não estavam no pedido: existem porque a verificação 1 do `docs:check` proíbe estilo inline nos exemplos da página de docs, e fazem a página mapear as 11 variantes do Figma (como o Progress faz com `--progress-bar-*`). Se o Renan preferir só a custom property, as classes saem sem afetar o resto. A linha usa `min-height` de 32 (o rótulo do Figma é um texto de 200 com altura automática, então um rótulo longo quebra e a linha cresce, com o trilho e o valor centralizados; lido pelo Claude em 2/12/2026). Um bloco comentado no fim do arquivo traz o layout empilhado (ver abaixo).
- **Layout empilhado, teste (Prompt 62, só no código):** `@container (width < 420px)` em `bar-row.css`, com `container-type: inline-size` em `.chart__rows` (`chart.css`). Uma Bar row não consulta a si mesma, então o contêiner é o `.chart__rows`; uma Bar row fora de um Chart continua lado a lado, a menos que um ancestral tenha `container-type: inline-size`. Abaixo de 420px: rótulo na linha 1 (largura total, quebra), trilho e valor na linha 2 (gap `--space-3`, valor centralizado no trilho), 4px (`--space-1`) entre as linhas, sem `min-height`, e 16px entre as linhas do Chart (`margin-top` de `--space-4` menos `--space-2`, sobre o gap de 8). Os 420px, os 4px e os 16px são escolhas para o teste visual. Para reverter, apagar o bloco comentado e a linha `container-type`.
- `css/components/chart.css` (novo): `.chart`, `__header`, `__title`, `__description`, `__rows`, `__footer`. O padding é `calc(var(--space-6) - var(--border-width-normal))` (D-23), para a borda ficar dentro dos 640 e o conteúdo medir 592, como no Figma; sem isso o trilho media 302 em vez de 304. Largura `width: 100%` com `max-width: 640px` (inferência, para telas pequenas). O título é um `h3` no exemplo e leva o estilo Heading/H3; o nível da tag é do autor.
- Registro: `css/hope.css` reconstruído (67 fontes); `scripts/build-review-page.mjs` ganha as chaves `Bar row` e `Chart`; `docs/data/components-map.json` ganha `BarRow` (11) e `Chart` (1); `docs/data/components-code-notes.json` ganha as contagens; `docs/data/components-content.json` ganha a entrada `chart` (grupo "Overlays and data", uma página para os dois conjuntos, como Tabs); `docs/components/chart.html` é gerada, e a barra de navegação das demais páginas ganha o link Chart. `docs/components/review.html` passa a mostrar 39 componentes, 303 variantes com classe CSS, 39 completos, 0 não criados.
- `DESIGN.md`: entrada de Bar row e Chart em "Sobreposições e dados no código", a regra "o número sempre aparece em texto" e o `TODO dark mode` do preenchimento no front matter, ao lado de `anchor`. Versão 2.23.0 no `DESIGN.md` e no cabeçalho do `css/tokens.css`.

**Mapa Figma para CSS (todos já existiam; nenhum token novo)**
- `Spacing/space-3`, `space-6`, `space-4`, `space-1`, `space-2` para `--space-3`, `--space-6`, `--space-4`, `--space-1`, `--space-2`; `Radius/radius-xs` e `radius-md` para `--radius-xs` e `--radius-md`; `Anchor/anchor` para `--color-anchor`; `Border/Default/Default` para `--color-border`; `Background/Default/Default` para `--color-bg`; `Text/Default/Default`, `Secondary` e `Tertiary` para `--color-text-1`, `--color-text-2` e `--color-text-3`. Os tamanhos 32, 24 e 64 usam `--space-8`, `--space-6` e `--space-16`; o 200 do rótulo é o único literal (nenhum token). Estilos de texto: body-sm Regular e Medium (`--fs-body-sm`, `--fw-regular` e `--fw-medium`, `--lh-160`), body-xs (`--fs-body-xs`) e Heading/H3 (`--fs-h3`, `--lh-140`, `--ls-normal`).

**Divergências registradas (na página de docs, estado `accepted`)**
- Degraus do preenchimento: o Figma desenha 0, 10 a 100; o código aceita qualquer valor de 0 a 100. Intencional, decisão do Renan.
- Fill=0: o Figma desenha uma barra de 0,8px. Inferência: o Figma não desenha um retângulo de largura zero, então o 0,8 é um artefato. O código desenha 0 de verdade.
- Layout empilhado (estado `pending`, não `accepted`): teste só do código, a variante do Figma ainda não foi criada. Motivo: "code-first test, Figma variant not created yet".

**Contraste (Light, cálculo a partir dos hex dos tokens)**
- Preenchimento `#1C5FA8` sobre o trilho `#E2E2E8`: 5,01:1. Preenchimento sobre a página `#FFFFFF`: 6,46:1. Trilho sobre a página: 1,29:1 (decorativo). Texto: rótulo, valor e título 19,42:1; descrição 10,76:1; rodapé 6,27:1.
- Inferência, não texto do WCAG nem do Figma: como o número está sempre em texto, a barra não é necessária para entender o conteúdo, e o SC 1.4.11 (3:1 para objetos gráficos necessários) não se aplica ao trilho nem ao preenchimento. Nenhuma cor foi mudada para passar.
- Dark, só para registro: preenchimento sobre o trilho 2,06:1 e sobre a página 2,64:1. Adiado, `TODO dark mode`.

**Medido (Chromium, por HTTP, `docs/components/chart.html`, Light e Dark)**
- A 1366: Chart de 640, linhas de 592, rótulo 200, trilho 304 por 24, valor 64; barras de 121,59 (40%), 91,19 (30%), 60,8 (20%), 30,39 (10%) e 0 (0%); `--bar-value: 37` dá 37,00% do trilho. Figma: 121,6 de 304 em Fill=40.
- Estilos computados conferem com a lista do Figma acima (padding 24, gap 16, borda 1px, raio 12, sem sombra; linha 32, gap 12; trilho e barra 24 com raio 4; título 16px, 22,4px de line height, peso 700; rótulo 13px, peso 400; valor peso 500).
- axe-core 4.14.1 na página, 1366 e 390, Light (e Dark): 0 violações. Incompletas: `hidden-content` nos dois e `color-contrast` a 390.
- Largura do documento igual à da viewport (1366 e 390). `npm run docs:check`: 0 erros. `npm run design:lint`: 0 erros, 78 avisos e 1 informação, os mesmos números de antes.

**A 390px, antes do layout empilhado (só medido; larguras do rótulo e do valor não mudaram)**
- Largura real do trilho no Chart da página de docs com a viewport em 390: 0px. O Chart mede 276 (a coluna da página o encolhe), as linhas 228, e rótulo 200 mais valor 64 mais dois gaps de 12 somam 288, mais que a linha. Forçando o Chart a 336 (a largura da coluna), a linha mede 288 e o trilho continua 0. Calculado, não medido: com um Chart de 342 o trilho teria 6px, com 358 teria 22px e com 390 teria 54px.

**Layout empilhado, medido depois (Chromium, `docs/components/chart.html`, Light)**
- Limite: 420px de largura do `.chart__rows`. Com 419,9px a linha empilha (trilho de 343,9, linha de 48,8); com 420px fica lado a lado (trilho de 132, linha de 32). Num Chart de 640 (conteúdo de 592) o lado a lado vale até um Chart de 468.
- A 390 (Chart de 276 na página de docs, conteúdo de 228): trilho de 152px, valor de 64, linha de 48,8px (20,8 + 4 + 24), 16px entre as linhas. A 320 (Chart de 206, conteúdo de 158): trilho de 82px, linha de 48,8px. Estas são as larguras do Chart nessa página: a coluna dela o encolhe (276 a 390 e 206 a 320).
- Sem regressão a 1366: estilos computados e retângulos dos 36 elementos do Chart iguais com e sem o bloco empilhado (0 diferenças; controle base contra base, 0). Lado a lado a 1366: linhas de 592 por 32, trilho de 304, valor de 64, como antes. Rótulo longo a 1366: a linha tem 41,59 de altura e o trilho e o valor ficam centralizados (centros iguais ao da linha).
- Largura do documento igual à da viewport a 1366, 390 e 320. axe-core 4.14.1 a 1366 e 390: 0 violações (incompleta `hidden-content`).
- Capturas para o Renan decidir, em `tmp-review/` na raiz (não versionada, o Renan apaga antes de commitar): `chart-390-stacked.png`, `chart-320-stacked.png`, `chart-1366-side-by-side.png` e `chart-390-long-label-row.png`.

**Não foi alterado**
- Os gráficos do case Cloud Cost (`finding-*-light.png` e `-dark.png`) são imagens PNG e não foram trocados; trocar é outra decisão, mais adiante. Nenhuma página do site usa Bar row ou Chart ainda. O valor de "FinOps support" não foi usado em exemplos de Bar row ou Chart. O texto da página do case dizia 40%, mas o gráfico mostra 6 de 10; em 2/12/2026 o texto foi corrigido para 60% e depois reescrito como contagem ("6 de 10" em inglês na página: "6 of 10"), junto com os demais números da pesquisa.
- O `h3` da entrada v2.22.4 e as demais entradas antigas ficam como estão.

**Não verificado**
- Firefox, Safari, aparelho real e leitor de tela. Os valores padrão do Chart no Figma (Title "Chart title"; Description "Short description of what the chart shows"; Show description true; Footer "Note or source, for example: n = 10 respondents."; Show footer true) foram lidos pelo Claude em 2/12/2026 e informados pelo Renan; não conferi no Figma. Container queries não foram testadas fora do Chromium.

## v2.22.4 · 2 de dezembro de 2026 · Título do Highlight Card em Heading/H3 e regra da escala de títulos (PATCH)

**Versão escolhida: PATCH (2.22.3 para 2.22.4), por analogia.** Nenhuma cláusula da seção 3 do `GOVERNANCE.md` (v1.9) nomeia este caso exato. As mais próximas, em "PATCH (v1.1.X)", cujo subtítulo é "refinamento", são "Ajuste de valor" (o tamanho, o line height e o tracking do título passam a seguir o Figma, sem token novo) e "Melhoria de documentação sem mudança técnica" (a regra da escala de títulos no `DESIGN.md`). É uma leitura por analogia, e o Renan decide se a aceita. Nenhum token, componente ou variante entra ou sai. Nenhum número D foi usado. `GOVERNANCE.md`, o inventário do Figma e `docs/case/decisoes-hope.md` não foram alterados.

**Decisões do Renan (2/12/2026)**
- O título do Highlight Card continua um `h3` e usa o estilo Heading/H3 (16px, line height 140%, letter-spacing 0, Bold).
- A escala de títulos para em H3. A tag define o nível semântico e cada componente escolhe o próprio estilo de texto. H4 a H6 no HTML reusam estilos Body em negrito por uma classe, quando preciso. Nenhum token novo.

**Fatos do Figma (Portfolio Components, `eJhyCvGmioTfm4eg4Mlqxo`, component set `1:516`, "Highlight Card", informados pelo Renan; não conferidos aqui)**
- Duas variantes: `Type=Icon` (título Heading/H3 16px, 140%, tracking 0, mais body-sm) e `Type=Metric` (valor Heading/H1 32px, título Heading/H3, body-sm). O H1 é só do valor da variante Metric.
- Os estilos de título do Figma são Display, H1, H2 e H3. Não há `--fs-h4`, `--fs-h5` nem `--fs-h6`, e nenhum será criado.

**Alterado**
- `css/components/cs-figure.css`, `.highlight-card h3`: `font-size` de `var(--fs-h1)` para `var(--fs-h3)`, `line-height` de `var(--lh-120)` para `var(--lh-140)` e `letter-spacing` de `var(--ls-tight)` para `var(--ls-normal)`. Peso bold, fonte display e cor de destaque ficam. Os três tokens já existiam, com esses nomes. Padding, raio, hover, grade e ordem dos cards não mudaram.
- `case-studies/cloud-cost-intelligence.html`: saíram os dois `<br>` dentro de `h3` de `.highlight-card` ("Better <br>data visualization" e "System <br>recommendations"). Nenhum texto mudou. A busca não achou outro `<br>` em `h3` de `.highlight-card`.
- `DESIGN.md`, seção Typography, depois da tabela dos estilos de texto do Figma: a regra de que a escala de títulos para em H3 (Display, H1, H2 e H3; a tag é o nível semântico; o componente escolhe o estilo; H4 a H6 reusam Body em negrito por uma classe; sem `--fs-h4` a `--fs-h6`), com o Highlight Card como exemplo. O `DESIGN.md` e `components-content.json` não têm uma entrada do Highlight Card, então não havia o que atualizar além desse exemplo. Versão 2.22.4 no `DESIGN.md` e no cabeçalho do `css/tokens.css`; `css/hope.css` reconstruído; as páginas de docs não mudaram de conteúdo.
- A linha da v2.4 ("`.highlight-card h3` usa `--fs-h1` (32px), como no Figma") não foi reescrita: o histórico fica, e esta entrada explica a correção.

**Todos os `.highlight-card` do repositório (nenhum em `index.html`, `about.html`, `design-system.html`, `drafts/` nem em `docs/`; em nenhum há número ou métrica no `h3`)**
- `case-studies/cloud-cost-intelligence.html`, 17 cards em 3 grupos. Stakeholders (5): "CPS PM", "CPS Engineering", "Telemetry Pipelines Engineering", "DIA Engineering", "Program Management". Necessidades (6): "Better data visualization", "Cost allocation and budgeting", "Anomaly detection and alerts", "System recommendations", "References to tools like AWS Trusted Advisor", "Alignment with AWS's Well-Architected framework". Terceiro grupo (6): "Better visualization", "Cost allocation", "Anomaly detection", "System recommendations", "Tool references", "AWS integration".
- `case-studies/sb-home-redesign.html`, 7 cards em 1 grupo: "Terms and conditions update", "Personalized recommendations", "Logout handling", "Side menu navigation", "Home personalization", "Partner integrations", "Points and loyalty balance".
- Nenhum outro seletor mira `.highlight-card h3` ou `.highlight-card p`. O `.case-section__row` só define a grade (flex, wrap, gap). O `:where(.case-section__body) p` tem especificidade 0 e não alcança o `h3`. O `.highlight-card p` (bold) não tem uso no HTML.

**Medido (Chromium, por HTTP, mesmo método dos Prompts 57 e 58: `reducedMotion: reduce`, animações desligadas, `data-theme` fixado; altura do card e linhas do `h3` = altura do `h3` dividida pelo line height computado)**
| Grupo (altura do card, máximo de linhas do `h3`) | 1920 | 1366 | 1024 | 390 |
|---|---|---|---|---|
| Cloud: stakeholders (5) | 86,39 a 163,17 px, 3L → 70,39 a 92,78 px, 2L | 86,39 a 163,17 px, 3L → 70,39 a 92,78 px, 2L | 86,39 a 163,17 px, 3L → 70,39 px, 1L | 79,19 a 110,38 px, 2L → 70,39 px, 1L |
| Cloud: needs (6) | 163,17 a 239,95 px, 5L → 92,78 px, 2L | 163,17 a 239,95 px, 5L → 92,78 px, 2L | 163,17 a 201,56 px, 4L → 70,39 a 92,78 px, 2L | 110,38 a 141,56 px, 3L → 70,39 a 92,78 px, 2L |
| Cloud: terceiro grupo (6) | 124,78 px, 2L → 70,39 px, 1L | 124,78 px, 2L → 70,39 px, 1L | 86,39 a 124,78 px, 2L → 70,39 px, 1L | 79,19 a 110,38 px, 2L → 70,39 px, 1L |
| Shell Box: 7 cards | 86,39 a 163,17 px, 3L → 70,39 a 92,78 px, 2L | 86,39 a 163,17 px, 3L → 70,39 a 92,78 px, 2L | 86,39 a 163,17 px, 3L → 70,39 px, 1L | 79,19 a 110,38 px, 2L → 70,39 px, 1L |

- Estilo computado do `h3` depois: 16px, 22,4px de line height, tracking `normal` (0), peso 700. Antes: 32px (26px em 390), 38,4px, -0,32px.
- A altura de uma linha de cards é a do card mais alto da linha. Dark e Light dão as mesmas alturas e linhas.
- Contraste do texto de destaque sobre o fundo do card, 16px bold (não é texto grande, então vale 4,5:1): Light `#1C5FA8` sobre `#F7F7F9` = 6,04:1; Dark `#F5C842` sobre `#242438` = 9,55:1. Iguais ao antes (a cor não mudou).
- Largura do documento igual à da viewport nas duas páginas de case, em Light e Dark, a 1920, 1366, 1024 e 390px.
- axe-core 4.14.1 nas páginas de case, 1366 e 390, Light e Dark: sem diferença contra o mesmo teste antes da mudança. `cloud-cost-intelligence`: `link-in-text-block` 2 (Light) e 3 (Dark); `sb-home-redesign`: nenhuma violação. O Prompt 58 mediu o `index.html`, não estas páginas, então a base é a medida antes da mudança.
- `npm run docs:check`: 0 erros. `npm run design:lint`: 0 erros, 78 avisos e 1 informação, os mesmos números de antes.
- Não verificado: Firefox e Safari, e a aparência em telas reais. Os cards ficaram menores (um card de uma linha tem 70,39px de altura, contra 79 a 163px antes); não corrigi, segundo o pedido, e deixo o Renan decidir.

**Itens que esta correção toca e que não foram editados**
- v2.4 (linha "`.highlight-card h3` usa `--fs-h1`") e v2.6.15 (linha que lista o `h3` dos `highlight-card` entre os textos que passaram a quebrar em mais linhas): o texto descreve o que era verdade na época. `GOVERNANCE.md`: nenhuma linha afetada.

## v2.22.3 · 2 de dezembro de 2026 · Nome acessível do CTA do card de case (PATCH)

**Versão escolhida: PATCH (2.22.2 para 2.22.3), por analogia.** A cláusula da seção 3 do `GOVERNANCE.md` (v1.9) mais próxima é "Correção de bug (contraste WCAG, token órfão, typo)", em "PATCH (v1.1.X)", cujo subtítulo é "refinamento". Não é correspondência literal: o exemplo da cláusula é contraste, e aqui o defeito é o nome acessível do link (SC 2.5.3, Label in Name, WCAG 2.1). É uma correção de acessibilidade do mesmo tipo da v2.20.7, e é essa a leitura por analogia; o Renan decide se a aceita. Nenhum token, componente ou variante entra ou sai, e nenhum valor visual muda. Nenhum número D foi usado. `GOVERNANCE.md`, o inventário do Figma e `docs/case/decisoes-hope.md` não foram alterados.

**Alterado**
- `index.html`: nos três CTAs `a.btn.btn--primary` dos cards (Shell Box Home Redesign, Cloud Cost Intelligence, CRM Retail Platform) saiu o `aria-label` ("View <título> case study") e entrou `<span class="visually-hidden">: <título></span>` depois do texto visível "View case study". O texto visível não muda. O nome acessível passa a começar pelo texto visível, o que o SC 2.5.3 pede (o texto apresentado visualmente tem de estar contido no nome; o rótulo no início é boa prática, segundo a página Understanding do W3C). O svg da seta segue `aria-hidden`. Os links `a.case-card__visual-link` e o card "coming soon" não mudaram.
- O `span` fica depois do ícone, e não entre o texto e o ícone. Medido: com o `span` logo depois do texto, o espaço em branco que o segue entra no layout flex do `.btn` e o botão cresce 8px (o `gap`) em 1366 (165,3 para 173,3). Depois do ícone, a largura não muda (165,3 por 44).
- `DESIGN.md`, seção Card: uma regra em prosa sobre o nome acessível de link com texto visível (contexto em `visually-hidden` depois do texto, não em `aria-label`), com a citação do SC 2.5.3 e a nota sobre a posição do `span` no `.btn`. O link de imagem redundante (dois links por card para o mesmo `href`) fica de fora, é decisão aberta. Versão 2.22.3 no `DESIGN.md` e no cabeçalho do `css/tokens.css`; `css/hope.css` reconstruído; as páginas de docs não mudaram de conteúdo.

**Busca no repositório (páginas HTML renderizadas, 43 páginas; links, botões e controles com `aria-label` ou `aria-labelledby` cujo nome não contém o texto visível)**
- Os três CTAs do `index.html` (corrigidos aqui). Nenhum outro CTA de card em `about.html`, `case-studies/*` ou `design-system.html` (o bloco do card no `design-system.html` usa `.case-card__action` sem `aria-label`).
- Fora do escopo, só relatado: `a.nav__linkedin` (em `index.html`, `about.html` e `case-studies/*`) tem `aria-label="LinkedIn"` e só um `span` `visually-hidden` como texto, sem texto visível, então o SC 2.5.3 não se aplica; e uma `tr.sm-row--linked` em `drafts/sigmamd-claims-worklist.html`, que tem `aria-label` e é um rascunho.

**Medido (Chromium, por HTTP)**
- axe-core 4.14.1 em `index.html` (tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice, experimental), 1366 e 390, Light e Dark: `label-content-name-mismatch` de 3 nós para 0 em todas as configurações. Os demais números não mudam: `color-contrast` 5 (Light) e 3 (Dark, 1366) e 5 (Dark, 390), 45 regras que passam, 2 incompletas.
- Nomes calculados pelo navegador (CDP): CTA "View case study : <título>" (o navegador põe um espaço antes dos dois pontos porque o `span` absoluto vira bloco); link de imagem sem mudança, "View case study: <título>".
- Sem mudança visual: estilos computados de todos os elementos e dos `::before` e `::after` (383 por configuração) iguais à base nas 5 configurações (numa de duas execuções do ramo apareceram 64 diferenças de subpixel e de margem, que sumiram na repetição; a base contra a base deu zero); 15 de 15 capturas dos três cards idênticas byte a byte na repetição; largura do documento igual à da viewport (1366 e 390); CTA 165,3 por 44 (1366) e 342 por 44 (390), iguais; `prefers-reduced-motion: reduce` e `no-preference` iguais.
- Caixa contida: `.btn` é `position: static`; o ancestral posicionado mais próximo do `span` é o `li.case-card` (`position: relative`, `overflow: hidden`), então o `span` não alarga o documento.
- `npm run docs:check`: 0 erros. `npm run design:lint`: 0 erros, 78 avisos e 1 informação, os mesmos números de antes.
- Não verificado: comando de voz e leitor de tela (nenhum foi usado).

## v2.22.2 · 2 de dezembro de 2026 · Nota do card "coming soon": fonte no Figma e seletores (PATCH)

**Versão escolhida: PATCH (2.22.1 para 2.22.2).** Cláusula da seção 3 do `GOVERNANCE.md` (v1.9), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Melhoria de documentação sem mudança técnica". Correspondência literal; nenhuma leitura por analogia nesta versão. Nenhum CSS, token, marcação ou página mudou. Nenhum número D foi usado. `GOVERNANCE.md` e o inventário do Figma não foram alterados.

**Alterado**
- `DESIGN.md`, seção Card, parágrafo da variante "coming soon": a frase que dizia que a opacidade é a da variante `State=Coming soon` e se apoiava em "o Renan informa" passa a citar a fonte no Figma, lida pelo Renan em 2/12/2026: Hope DS | Portfolio Components (`eJhyCvGmioTfm4eg4Mlqxo`), página `└ Case Card`, component set `1:458`, variante `State=Coming soon` (`1:495`). Nela, o frame `content` tem opacidade 0,65 e o frame `visual` tem 0,5; nenhum outro nó tem opacidade própria e não há escala de cinza nem desfoque. Os valores `opacity: 0.65` (conteúdo) e `opacity: 0.50` (visual) conferem. O `grayscale(55%)` do visual e o `opacity: 0.55` do `.case-card__tag` são só do código, sem correspondente no Figma; foi dito assim, sem chamá-los de divergência a corrigir. O mapeamento dos frames `content` e `visual` para `.case-card__content` e `.case-card__canvas` está marcado como inferência.
- Mesmo parágrafo: a referência "`css/components/case-card.css`, linhas 244 a 256" foi trocada pelos nomes dos seletores (`.case-card--placeholder .case-card__content`, `.case-card__canvas`, `.case-card__tag` e `.metric__value`), porque número de linha envelhece. A referência a linhas do `index.html` (376 a 415), no mesmo parágrafo, não estava no pedido e ficou como estava.
- A decisão do Renan de 29/11/2026 (componente de interface inativo, isenção do SC 1.4.3 por analogia, a página do W3C não nomeia cards) e a consequência com as medidas do axe ficam sem mudança.
- Versão 2.22.2 no `DESIGN.md` e no cabeçalho do `css/tokens.css`; `css/hope.css` reconstruído.

## v2.22.1 · 1 de dezembro de 2026 · Rótulo do Button Ghost alinhado ao Figma (PATCH)

**Versão escolhida: PATCH (2.22.0 para 2.22.1).** Cláusula da seção 3 do `GOVERNANCE.md` (v1.9), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Ajuste de valor". Correspondência literal: um valor de cor do componente é alinhado ao Figma, sem token novo, sem variante nova e sem token removido. É uma mudança visível, e por isso tem entrada própria; não é MINOR porque nenhum componente, token, cor ou escala entra, e não é MAJOR porque nenhum token muda de valor ou sai. Nenhum número D foi usado.

**Alterado**
- `css/components/button.css`: a cor do rótulo do `.btn--ghost` e do `.btn--ghost-sm` no Default passa de `var(--color-text-2)` para `var(--color-text-1)`, o token de `Text/Default/Default` (`#0D0D0F` no Light, `#FFFFFF` no Dark; conferido no navegador). Decisão do Renan em 1/12/2026, a partir do Figma Core (Button `11:105`, Medium, Ghost, lido em 1/12/2026): Default, Focus e Loading usam `Text/Default/Default`, Hover `Text/Neutral/Default` e Disabled `Text/Disabled/Default`. Hover, Disabled e Loading não mudaram. O Focus não tem regra de cor e herda o Default, então a cor dele acompanha o Default, como no Figma. O arco do Loading já era `--color-text-1`; o comentário no CSS deixou de dizer que ele diferia do rótulo.
- O ícone dentro do Ghost Button (`Show icon L` e `Show icon R`): o `.btn .icon` usa `color: inherit` e `fill: currentColor`, então o glifo segue o rótulo, que é o modo Default do Figma. Medido com um ícone à esquerda e outro à direita no `.btn--ghost` e no `.btn--ghost-sm`: glifo igual ao rótulo nos dois, Light e Dark. Nada a mudar.
- O Icon Button Ghost não muda: o glifo segue `--icon-color-secondary` no Default, no Focus e no Loading e `--icon-color-neutral` no Hover, como no Figma. A página `docs/components/icon-button.html` não mudou de cor (comparado antes e depois).
- `DESIGN.md`: `button-ghost.textColor` de `{colors.text-secondary}` para `{colors.text-primary}`, e os pares reais do bloco de avisos do linter (`button-ghost` 19,42 e 17,06). O `design:lint` segue com o aviso de `button-ghost`: agora compara `#0D0D0F` com preto (1,08, antes 1,95). `components-content.json`: o valor do Figma para o Ghost Default passa a `Text/Default/Default` (lido em 1/12/2026), a linha de contraste do Ghost Default e a lacuna `button-loading-ghost-arc`, que fica resolvida. Versão 2.22.1 no `DESIGN.md` e no cabeçalho do `css/tokens.css`; `css/hope.css` reconstruído; `docs/components/button.html` regerado (os tokens da linha do Ghost e do Ghost Small). `design-system.html` não mudou no código, só na cor que o botão Ghost mostra.

**Medido (Chromium, por HTTP, `.btn--ghost` e `.btn--ghost-sm`, 1366)**
- Default, rótulo: Light `rgb(61,61,69)` para `rgb(13,13,15)`; Dark `rgb(180,180,200)` para `rgb(255,255,255)`. Contraste do rótulo sobre o fundo da página (`#FFFFFF` no Light e `#1A1A2E` no Dark): 10,76 para 19,42 no Light e 8,37 para 17,06 no Dark. Igual no `design-system.html` e em `docs/components/button.html`, no Ghost Medium e no Small.
- Sem mudança: Hover (`rgb(255,255,255)` sobre `rgb(61,61,69)` no Light, `rgb(13,13,15)` sobre `rgb(226,226,232)` no Dark), Disabled (`rgb(144,144,168)` Light, `rgb(105,105,126)` Dark) e Loading (rótulo transparente, arco `rgb(13,13,15)` Light e `rgb(255,255,255)` Dark). Focus: o anel continua 2px com 2px de espaço; a cor do texto acompanha o Default (`rgb(13,13,15)` Light e `rgb(255,255,255)` Dark, antes `rgb(61,61,69)` e `rgb(180,180,200)`).
- `npm run docs:check`: 0 erros. `npm run design:lint`: 0 erros, 78 avisos e 1 informação, os mesmos números de antes.

## v2.22.0 · 1 de dezembro de 2026 · Banner removido, estado Loading, Badge Small, ícone do Menu item e Logo (MINOR)

**Versão escolhida: MINOR (2.21.0 para 2.22.0).** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "MINOR (v1.X.0)", cujo subtítulo é "adição funcional": "Novo componente entra no DESIGN.md" (o Logo ganha classe e página de docs) e "Expansão de escala (mais tamanhos, mais variantes)" (o estado Loading do Button e do Icon Button, o Badge Small, o ícone do Menu item). A remoção do Banner não tem cláusula literal, e nenhuma lista fala em remover componente. Não é MAJOR: a cláusula do MAJOR é "Quebra compatibilidade reversa de tokens" (a D-41), e nenhum token foi removido nem mudou de valor; só a classe `.banner`, que nenhuma página mostrava, saiu. Leitura em parte por analogia, a mesma da v2.20.6 (remoção do `header__status-badge`, que o Renan classificou como PATCH) e da v2.20.10. Alternativa: MAJOR 3.0.0 se o Renan ler a remoção de um componente como mudança estrutural. As versões 2.20.10, 2.21.0 e esta seguem como três entradas, na ordem do histórico; juntá-las numa só é possível, passando o texto das entradas anteriores para esta. `GOVERNANCE.md` não foi alterado.

**Removido**
- Banner (decisão do Renan em 1/12/2026: o Alert cobre o aviso; se um aviso de página voltar a ser preciso, entra como variação de layout do Alert ou como Banner novo, em MINOR). `css/components/banner.css`, `docs/components/banner.html`, a entrada `banner` de `components-content.json`, a chave `Banner` e o `.banner--wip` de `components-map.json`, a regra `.docs-ds-preview > .banner` de `docs/docs.css`, a unidade e o demo do `scripts/build-review-page.mjs`, o item "Banner" da prosa do `DESIGN.md` (e a menção na regra do Solar e no registro de renomeações), a frase "A brand strip, not a status: use Banner." do Alert, e o aviso oculto (`display: none`) "being finalized" de `case-studies/sb-home-redesign.html`. Nenhuma página mostrava o Banner. Os links da barra lateral saem pelo gerador. O histórico do CHANGELOG não foi tocado.

**Alterado**
- `css/components/button.css` e `icon-button.css`: estado Loading pelo atributo `aria-busy="true"`. Preenchimento, borda, tamanho e raio do Default; rótulo e ícones (ou o glifo) invisíveis mas no layout e na árvore de acessibilidade; spinner de 24px centralizado por `::after`, com o mesmo anel do Spinner (conic-gradient, mask, `spinner-rotate`). Arco por estilo, da tabela do Figma: Primary `Text/Neutral/Default`, Secondary e Ghost `Text/Default/Default`, Inverse `Text/Neutral/Inverse`, Destructive `Text/Danger/Inverse`; trilho na mesma cor a 25%. Sem hover (`pointer-events` desligado, `cursor: progress`). O foco por teclado não foi removido: o controle não é `disabled`. Em `prefers-reduced-motion` a rotação vira o pulso do Spinner; em cores forçadas o anel usa `Highlight` e `GrayText`. O `.spinner` em si não mudou: o arco dele some num Primary preto, por isso o Loading tem os próprios `--loading-arc`.
- `css/components/badge.css`: `.badge--sm` (11px Body xs Medium a 160%, `space-1` e `space-2`), com o desconto da borda de 1px no Neutral (D-23). Medido: 25,59px de altura contra 28,80 do Medium.
- `css/components/menu.css`: `.menu__icon`, ícone de 16px à esquerda do rótulo, com o `gap` de 8px do item; a cor é a do rótulo em Default, Danger, Selected e Disabled.
- `css/components/logo.css` (novo): `.logo`, 130 por 36, para os dois arquivos do logo. `logos/logo-light-mode.svg`: o logotipo passa de `#000000` para `Neutral/ink` (`#0D0D0F`, lido em `figma-tokens.json`); o arquivo Dark não mudou. O header segue com `.nav__logo-light` e `.nav__logo-dark`.
- Docs: página nova `docs/components/logo.html`; Button e Icon Button com os exemplos de Loading e o estado nas propriedades; Badge com a propriedade Size e a coluna Small; Avatar com a propriedade Type (Initials e Image); Menu item com `Show icon` e `Icon`; Input, Textarea e Select com `Show label`, `Placeholder`, `Value text` e `Show helper text`, e os textos de exemplo "Placeholder text", "Value" e "Select an option" (o Select mantém a lista de países no estado Filled). Contagens de variantes no mapa: Button 50, Icon Button 40, Badge 10, Avatar 6, Logo 2. `docs/docs.css`: o `[aria-busy]` do container do Skeleton deixa de pegar os botões em Loading, e o logo Dark ganha um fundo escuro só na página de docs. `docs/components/review.html` foi regerado contra o inventário de 1/12/2026.
- `DESIGN.md`: parágrafo "Estado Loading, Badge Small, ícone do Menu item e Logo". Versão 2.22.0 no `DESIGN.md` e no cabeçalho do `css/tokens.css`.

**Medido (Chromium, por HTTP, contra o `hope.css` da v2.21.0 servido no lugar do novo)**
- Estilo computado de todos os elementos, com `::before` e `::after`, 1366 e 390, Light e Dark: `docs/components/button.html`, `icon-button.html`, `badge.html`, `menu.html`, `avatar.html`, `input.html`, `index.html`, `case-studies/sb-home-redesign.html` e `design-system.html`: 36 execuções, 10.920 elementos, 7.722.732 propriedades; controle base contra base, 0 diferenças. As únicas diferenças são alturas de contêineres em `badge.html` a 390 (os badges Small ocupam menos linhas): nenhum elemento existente mudou de estilo. Os elementos com classe nova ficaram fora dessa comparação e foram medidos à parte.
- Loading, 72 controles (10 estilos e tamanhos do Button e 8 do Icon Button, em Light e Dark, 1366 e 390): fundo, borda, altura, raio e padding iguais aos do Default (os 52 que têm um Default de mesmo rótulo são idênticos; nos demais só a largura difere, porque o rótulo do exemplo é "X Loading"). Spinner de 24 por 24 nos dois tamanhos. Arcos: Primary `rgb(255,255,255)` no Light e `rgb(13,13,15)` no Dark, Secondary e Ghost o contrário, Inverse o oposto do Primary, Destructive branco nos dois.
- Badge Small: 25,59px de altura, 11px, padding 4px 8px (3px 7px no Neutral) nos cinco estilos, Light e Dark. Menu item com ícone: 16 por 16, a cor do ícone igual à do rótulo em Default, Danger, Selected e Disabled, Light e Dark. Logo Light no header: 1.969 de 19.240 pixels mudam, com diferença máxima de 15 em um canal (o preto de `#000000` para `#0D0D0F`); Dark, 0 pixels.
- axe-core 4.14.1 em onze páginas, Light e Dark, 1366: contagens iguais antes e depois, sem violação nova (`input.html` 2, `select.html` 1 e `textarea.html` 1, todas o texto de ajuda do campo desabilitado; `index.html` 2 regras e 8 nós no Light).

**Decisões do Renan sobre o Loading (1/12/2026) e divergências conhecidas**
- Arco do Ghost em Loading: fica `Text/Default/Default`, como na tabela do Figma. O rótulo do Ghost Default no Figma passou a ser `Text/Default/Default`; o código ainda usa `Text/Default/Secondary` (ver a divergência nova abaixo).
- Destructive em Loading: o código mantém os paints do Default (`--color-error`). O Figma liga Default e Loading a `Background/Danger/Default` e `Border/Danger/Default`: Light `#B83434` nos dois (`Functional/error`), Dark `#261616` no fundo (`Night/error-soft`) e `#F28585` na borda (`Functional/error-light`). Igual no Light, diferente no Dark. O Dark não está no ar (o botão de tema está escondido), então nada mudou. Registrado como `TODO dark mode` no front matter do `DESIGN.md` (ao lado de `bg-danger-default-dark`, onde o repositório guarda os pendentes do Dark) e na lacuna `button-loading-danger-fill` de `components-content.json`.
- Foco no Loading: o controle segue focável, com o anel de foco. É uma escolha do código: o Figma não tem uma variante Loading com Focus e não vai ganhar uma. Dito no `DESIGN.md`.
- Ativação enquanto ocupado: sem script compartilhado. O `DESIGN.md` diz que a página deve ignorar clique, Enter e Espaço enquanto `aria-busy="true"`. Nenhuma página usa o Loading ainda.
- **Divergência nova, em aberto:** o rótulo do Ghost Default no Figma é `Text/Default/Default` (Light `#0D0D0F`, Dark `#FFFFFF`); o código usa `Text/Default/Secondary` (Light `#3D3D45`, Dark `#B4B4C8`) em `.btn--ghost` e `.btn--ghost-sm`, e o glifo do `.icon-btn--ghost` usa `--icon-color-secondary`, o mesmo valor. É uma mudança de valor visível e fica para uma entrada própria, se o Renan decidir alinhar. Só o `design-system.html` e as páginas de docs mostram o Ghost; nenhuma página publicada o usa.

**Fechamento da 2.22.0 (1/12/2026, depois do relatório)**
- `docs/data/figma-tokens.json`: entradas `Size/control-md` (44) e `Size/control-sm` (36), Primitives, `FLOAT`, `cssName` `--size-control-md` e `--size-control-sm`, no formato dos vizinhos, e `readAt` 2026-12-01 (Foundation lido pelo Renan). Contagens: Primitives 88, Semantic 75, Typography 15, Icon 1, total 179. O `docs:tokens` passa a ver 164 tokens iguais ao Figma (eram 162): os dois novos conferem com o CSS.
- `docs/data/figma-components-inventory.json` (leitura de 1/12/2026, colocada pelo Renan): com ele, `npm run docs:check` passa com 0 erros e `docs/components/review.html` está em dia.
- Tab group (`2648:1494`) e Pagination (`2648:1549`): entradas `TabGroup` e `Pagination` em `components-map.json` (`.tabs__list` e `.pagination__list`), chaves no `scripts/build-review-page.mjs` e nas páginas Tabs e Pagination, e uma lacuna `documented` em cada. A comparação com o CSS não achou diferença de valor: linha de 1px `Border/Default/Default` sob os tabs, tab de 40 com padding 16 e sem gap, indicador de 1,5px `Background/Neutral/Default`; itens de 36 por 36, gap de 4, sem padding. Os 560 e os 276 são larguras do exemplo; a lista do código é fluida e os tabs abraçam o rótulo.
- Menu item: o ícone do exemplo da página de docs passa a ser o Phosphor Gear (Regular), exportado do Figma em 32 por 32 com traço de 2 e `stroke="currentColor"`. A convenção do repositório é `viewBox="0 0 256 256"` com `fill="currentColor"` e o contorno preenchido; o Gear é de traço, então cada `path` leva `fill="none"` (o `.icon` define `fill: currentColor` no `svg` e o atributo no `path` vence). Um traço de 2 numa grade de 32 equivale a 16 numa de 256: a 16px dá 1px, o mesmo peso do Regular.
- Select: o exemplo Filled da página de docs passa a usar rótulos genéricos ("Option", "Option 2" e "Option 3"); o placeholder segue "Select an option".

**Pendente (precisa do Renan)**
- Linhas do `GOVERNANCE.md` que citam o Banner (466, 482 e 523), com a substituição proposta no relatório. O arquivo não foi alterado.
- Chart e Bar row: só levantamento, sem implementação.

**Ainda em aberto (não faz parte desta versão)**
- Os 70 avisos `orphaned-tokens`, o `typography.code.note`, o mapa `motion`, o texto de ajuda do campo desabilitado (axe), o raio do campo do portão de autenticação, e a falta de teste com leitor de tela, inclusive do `aria-busy`.

## v2.21.0 · 29 de novembro de 2026 · Alturas e raios dos controles alinhados, Button Small em todos os estilos e Icon Button com mais estilos (MINOR)

**Versão escolhida: MINOR (2.20.10 para 2.21.0).** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "MINOR (v1.X.0)", cujo subtítulo é "adição funcional": "Nova família de tokens (motion, theme, etc.)", para `--size-control-md` e `--size-control-sm`, e "Expansão de escala (mais tamanhos, mais variantes)", para o Small em todos os estilos do Button, para o Icon Button com Secondary, Destructive e Small, e para o Small do Input e do Select. Não é MAJOR: a cláusula do MAJOR é "Quebra compatibilidade reversa de tokens", e nenhum token mudou de valor ou saiu; o raio do Button de 12 para 8px e a altura de 44,8 para 44px mudam o visual de todo botão, mas são "Ajuste de valor" (cláusula do PATCH) dentro de uma versão MINOR. Leitura em parte por analogia: nenhuma cláusula fala em mudar o raio de um componente existente. A remoção do botão Accent (2.20.10, ainda não mesclada) fica como versão própria: as duas mudanças são independentes e a ordem de merge é a do histórico. Alternativa: juntar a 2.20.10 nesta versão, passando o texto da entrada dela para esta. `GOVERNANCE.md` não foi alterado.

**Alterado**
- `css/tokens.css`: `--size-control-md: 44px` e `--size-control-sm: 36px`, com os nomes pedidos (`Size/control-md` e `Size/control-sm` no Foundation, sem conflito com nenhum token existente).
- `css/components/button.css`: altura fixa (`height: var(--size-control-md)`), sem padding vertical e sem `min-height`; raio `--radius-sm`; o anel de foco segue o raio (`border-radius: var(--radius-sm)`, `outline-offset` 2px). Padding horizontal de 19px (20 menos o 1px de borda, D-23) e, no Small, 15px. Novo `.btn--sm` para todos os estilos (36px). O `.btn--ghost-sm` perde o raio pill e o `min-height: 0`, e continua como o Ghost Small.
- `css/components/icon-button.css`: `width` e `height` vêm dos tokens (44 e 36), com `.icon-btn--sm`; novos `.icon-btn--secondary` e `.icon-btn--destructive` com as tintas dos estilos de mesmo nome do Button, e o Ghost Hover passa a ser o do Button (fundo `--color-bg-neutral-hover`, ícone branco; antes `--color-bg-alt` e ícone padrão). O ícone segue com 24px nos dois tamanhos.
- `css/components/field.css`: `.input` e `.select` com `height: var(--size-control-md)` e sem padding vertical (antes `min-height` de 44,8px); `.input--sm` e `.select--sm` com 36px. O Textarea não mudou (96px, raio 8px).
- `docs/data/components-content.json`, `components-map.json` e `components-code-notes.json`, mais as páginas geradas: alturas, raios e tamanhos do Button, o Icon Button (summary, propriedades, tokens por estado, contrastes e lacunas) e a propriedade Size do Input e do Select, com um exemplo Small em cada. Variantes: Button 24 para 40, Icon Button 8 para 32, Input e Select 10 para 20. `DESIGN.md`: parágrafo "Tamanhos e raios dos controles". Versão 2.21.0 no `DESIGN.md` e no cabeçalho do `css/tokens.css`.

**Medido (Chromium, por HTTP, contra o `hope.css` da `main` servido no lugar do novo)**
- Estilo computado de todos os elementos, com `::before` e `::after`, estado padrão: `docs/components/button.html`, `icon-button.html`, `input.html`, `index.html`, `design-system.html` e `case-studies/dotz.html`, 1366 e 390, Light e Dark: 24 execuções, 8.408 elementos, 5.987.672 propriedades; controle base contra base, 0 diferenças. As diferenças são só `height` e `block-size`, `min-height`, `padding-*`, os oito `border-*-radius` e o que deriva da altura (`transform-origin`, `perspective-origin`, `grid-template-rows` dos cards, a posição do texto oculto). Os elementos com classe nova ficaram fora da comparação.
- Hover, foco por teclado e disabled, 132 pares elemento e estado: diferenças só em altura (44,8 para 44 e 36,8 para 36), raio (12 para 8 e pill para 8 no Ghost Small) e padding (vertical para 0). Única mudança de cor: o Ghost Hover do Icon Button (fundo `rgb(247,247,249)` para `rgb(61,61,69)` e ícone de `rgb(13,13,15)` para branco no Light; igual ao do Button Ghost). A borda e o contorno de foco mudam de cor junto, porque seguem a cor do ícone.
- Alinhamento numa página de teste fora do repositório, com Button, Icon Button, Input e Select em linha: Medium 44,00 nos quatro (antes 44,80, 44,00, 44,80 e 44,80) e Small 36,00 nos quatro.
- A página fica mais curta onde há botões empilhados: `index.html` 2px a 1366 e 7px a 390, `design-system.html` 6px e `case-studies/dotz.html` 2px, os dois a 390. Nenhuma outra mudança de layout.
- axe-core 4.14.1 em seis páginas, Light e Dark, 1366: contagens iguais antes e depois (nenhuma violação nova).

**Pendente (precisa de uma releitura do Figma)**
- `docs/data/figma-components-inventory.json` ainda diz Button 28 (e lista `Accent`), Icon Button 8, Input 10 e Select 10. O `docs:review` compara essas contagens com o `components-map.json` e para (Button 40, Icon Button 32, Input 20, Select 20 no mapa), então `docs/components/review.html` não foi regerado e o `docs:check` segue com os 2 erros dos demos `btn--accent` (os mesmos da 2.20.10). Precisa de uma releitura do Core: contagem de variantes e `props` (Style e Size) do Button, do Icon Button, do Input e do Select.
- `docs/data/figma-tokens.json` ainda não tem `Size/control-md` e `Size/control-sm`: o `docs/tokens.html` os mostra como "not in Figma" até a releitura do Foundation. Não foram editados à mão.
- O campo do portão de autenticação (`css/auth.css`, raio 12px, cerca de 51px de altura) e o botão dele (`.btn`, agora 8px e 44px) deixam de ter o mesmo raio. O portão não é carregado por nenhuma página publicada.

**Ainda em aberto (não faz parte desta versão)**
- Os 70 avisos `orphaned-tokens`, o `typography.code.note`, o mapa `motion`, o texto de ajuda do campo desabilitado (axe) e a falta de teste com leitor de tela.

## v2.20.10 · 29 de novembro de 2026 · Botão Accent removido (PATCH)

**Versão escolhida: PATCH (2.20.9 para 2.20.10), por analogia.** Nenhuma cláusula da seção 3 do `GOVERNANCE.md` (v1.8) nomeia a remoção de uma variante de componente. A lista do MAJOR fala de "quebra compatibilidade reversa de tokens" (a D-41 leu assim a remoção do `--z-overlay`), e aqui nenhum token foi removido, só a classe `.btn--accent` e o que a documenta; nenhuma página do site a usava. A lista do MINOR trata de expansão ("mais variantes"), e esta é uma contração. A analogia mais próxima é a v2.20.6, em que o Renan classificou como PATCH a remoção do `header__status-badge` (sem uso, sem token removido). As remoções do `.badge--draft` (v2.7.0) e do Default do Toast (v2.11.0) entraram dentro de versões MINOR por outros motivos, então não são precedente de uma remoção isolada. Alternativa: MINOR 2.21.0, se o Renan ler a retirada de uma variante de um componente como mudança de superfície do DS. `GOVERNANCE.md` não foi alterado.

**Alterado**
- `css/components/button.css` (commit `3bbe51f`): saem `.btn--accent` e `.btn--accent:hover`. A variante não tinha regra própria de disabled (usava a regra comum de `.btn.btn:disabled`). Decisão do Renan em 29/11/2026: a cor da ação principal é o preto do Primary, então o Accent não tem papel próprio; o Inverse fica, porque o rodapé o usa (D-24). O Figma Core remove as variantes Accent do conjunto Button (trabalho feito à parte).
- `docs/data/components-content.json` (commit `d104f78`): a opção `Accent` do eixo Style, a linha de tokens do Accent, as duas linhas de `contrastText` ("Accent Default" 6,46 e 12,23, "Accent Hover" 8,78 e 10,72), a lacuna `button-accent-text-token-as-fill` e o item "Accent: emphasis." da lista de uso. `docs/data/components-map.json`: as quatro variantes Accent (Default, Hover, Focus, Disabled), `figmaVariants` e `implemented` do Button de 28 para 24, e o texto do mecanismo de hover. `docs/data/components-code-notes.json`: as contagens do Button (28 para 24), a nota "all 7 styles" (agora 6) e a nota do `.btn--solar`, que dizia "Not the same as Figma's Accent" e agora diz que o Solar é só do site. As páginas `docs/components/button.html` (os dois botões de exemplo, o código e a linha da tabela de tokens), `docs/components/index.html` (28 para 24) e as de tokens foram regeradas.
- `DESIGN.md`: nada a remover (o front matter não tinha chave do Accent e a prosa dos botões não o listava). Versão 2.20.10 no `DESIGN.md` e no cabeçalho do `css/tokens.css`; `css/hope.css` reconstruído.

**Tokens (nenhum removido)**
- Os tokens que o Accent usava seguem definidos. Usos fora do botão: `--color-bg-brand-secondary` (`.badge--anchor`) e `--color-text-brand-hover` (`auth.css`, `testimonial-card.css`, `reset.css`) continuam em uso. `--color-bg-brand-default` e `--color-text-inverse` não têm mais nenhum uso em `css/`; o `docs:tokens` agora os marca como sem uso (55 para 57). Não foram removidos.

**Medido**
- Estilo computado de todos os elementos, com `::before` e `::after`, por HTTP, Chromium, contra o `hope.css` da `main` servido no lugar do novo (mesmo HTML; os `.btn--accent` ficaram fora): `docs/components/button.html`, `index.html`, `design-system.html` e `case-studies/dotz.html`, 1366 e 390, Light e Dark: 16 execuções, 6.888 elementos, 4.930.248 propriedades, 120 botões; 0 diferenças; controle base contra base, 0. Primary, Secondary, Ghost, Ghost Small, Inverse e Destructive, nos estados Default e Disabled, têm o mesmo fundo, cor, borda e altura (44,80px; 36,80px no Small) antes e depois.

**Pendente (precisa de uma releitura do Figma)**
- `docs/data/figma-components-inventory.json` (snapshot de 19/11/2026) ainda diz que o Button tem 28 variantes e lista `Accent` em `props.Style`. O `docs:review` compara essa contagem com a do `components-map.json` e para com "components-map.json: Button says 24 Figma variants, the inventory says 28", então o `docs/components/review.html` não foi regerado e ainda mostra dois botões `btn--accent`; por isso o `docs:check` falha com 2 erros (`review.html:220` e `:226`). O snapshot não foi editado à mão. Numa cópia da árvore fora do repositório, com o snapshot em 24 variantes e sem `Accent`, o `docs:review` regera a página e o `docs:check` passa com 0 erros.

**Ainda em aberto (não faz parte desta versão)**
- O texto de ajuda do campo desabilitado (3,11 Light e 3,18 Dark no axe), os dois nós do `design-system.html` que o axe marca, os 70 avisos `orphaned-tokens`, o `typography.code.note`, o mapa `motion` e a falta de teste com leitor de tela.

## v2.20.9 · 29 de novembro de 2026 · Nota do card "coming soon" e linha do placeholder no Input (PATCH)

**Versão escolhida: PATCH (2.20.8 para 2.20.9).** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Adição de exemplo ou regra ao prosa do DESIGN.md" para a nota do card, e "Melhoria de documentação sem mudança técnica" para a nota e para a linha de dados. Correspondência literal; nenhuma leitura por analogia nesta versão. Nenhum CSS, token, marcação ou página mudou. `GOVERNANCE.md` não foi alterado.

**Alterado**
- `DESIGN.md`, seção "Card" (commit `dedd9bc`): três parágrafos sobre a variante `.case-card--placeholder`. Dizem o que ela é (um case ainda não escrito; no CSS, `case-card.css` linhas 244 a 256: conteúdo com `opacity: 0.65`, visual com `0.50` e `grayscale(55%)`, tag com `0.55`; o Renan informa que é a opacidade da variante `State=Coming soon` do Figma), o que a marcação faz hoje (sem link e sem elemento focável; o único controle é um botão `disabled aria-disabled="true"`; o `<li>` leva `aria-label` com "coming soon"; o card em si não é `disabled`), a decisão do Renan de 29/11/2026 (o card é tratado como componente de interface inativo, com o texto isento do SC 1.4.3 do WCAG 2.2 pela mesma regra dos controles desabilitados, com a fonte do W3C e a ressalva de que a página trata de componentes de interface inativos e não nomeia cards, então é uma leitura dele e não uma regra da norma), e a consequência (o axe segue marcando o texto do card: Light 3,87 no `.case-card__meta` e 2,89 no `.metric__value` e no `.metric__label`, Dark 4,29 e 3,09, medido de novo em 29/11/2026; se o card ganhar link ou controle habilitado, a isenção deixa de valer). A marcação não foi alterada: o card não é marcado como inativo.
- `docs/data/components-content.json`, Input, `accessibility.contrastText` (commit `4e33295`): uma linha, no formato das do Button, para o placeholder (`.input::placeholder` e `.textarea::placeholder`, `Text/Default/Tertiary`) sobre o fundo do próprio campo: 6,27 no Light (`#5F5F6E` sobre `#FFFFFF`) e 5,48 no Dark (`#9090A8` sobre `#1A1A2E`), medidos de novo no Chromium em `docs/components/input.html` e `textarea.html`. Nenhuma página gerada mudou: os geradores não leem `contrastText`, então a linha só fica no JSON. O placeholder desabilitado (2,41 e 2,48) não ganhou linha, porque a isenção do disabled já está registrada.
- `DESIGN.md` e o cabeçalho do `css/tokens.css` em 2.20.9; `css/hope.css` reconstruído.

**Ainda em aberto (não faz parte desta versão)**
- O texto de ajuda do campo desabilitado (`#in-disabled-help` e `#in-disabled-filled-help` em `docs/components/input.html`), que o axe marca em 3,11 no Light e 3,18 no Dark.
- Os dois nós do `design-system.html` que o axe marca: `.ds-swatch__note` (1,58) e o texto dos itens do `logo-strip` (3,63).
- Os 70 avisos `orphaned-tokens`, o aviso `typography.code.note` e o mapa `motion` ignorado.
- Nada foi testado com leitor de tela, em especial os cards em `ul > li`.

## v2.20.8 · 29 de novembro de 2026 · Pares do card alinhados ao Figma e avisos de contraste do linter documentados (PATCH)

**Versão escolhida: PATCH (2.20.7 para 2.20.8), em parte por analogia.** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Ajuste de valor" para o alinhamento dos dois pares do front matter ao Figma, e "Melhoria de documentação sem mudança técnica" e "Adição de exemplo ou regra ao prosa do DESIGN.md" para o bloco novo sobre os avisos do linter. Nenhuma cláusula fala em front matter de componente que o linter lê; tratei o ajuste como "Ajuste de valor" porque troca o token de um par para o que o Figma usa. Nenhum CSS, token, marcação ou página mudou. `GOVERNANCE.md` não foi alterado.

**Alterado**
- `DESIGN.md`, front matter (commit `e865207`): `card-description.textColor` passa de `{colors.text-secondary}` para `{colors.text-primary}` (`--color-text-1`, `Text/Default/Default`), e `card-meta.textColor` de `{colors.text-tertiary}` para `{colors.text-secondary}` (`--color-text-2`, `Text/Default/Secondary`). Decisão do Renan em 29/11/2026, a partir do Case Card do Figma (variante Default: lead em `Text/Default/Default`, meta em `Text/Default/Secondary`, os dois em 16px). O código já fazia assim: `.case-card--glass .case-card__lead` usa `--color-text-1` e `.case-card--glass .case-card__meta` usa `--color-text-2`. O mapeamento dos tokens vem de `docs/data/figma-tokens.json`. Os rótulos das métricas (`Text/Default/Tertiary`, 13px, `.metric__label`) não têm chave no front matter e não foram tocados. As páginas de docs foram regeradas e não mudaram (só terminações de linha).
- `DESIGN.md`, prosa (commit `10a9476`): o bloco "Avisos de contraste do linter que permanecem", depois de "Tokens de tema dark, órfãos por arquitetura". Diz que cinco dos seis avisos `contrast-ratio` vêm de `backgroundColor: "transparent"` (o linter 0.4.0 resolve para preto e lê só o Light), traz os pares reais medidos no navegador, e registra que o `button-disabled` (2,41 no Light e 2,48 no Dark) está abaixo de 4,5:1 por ser um componente inativo, isento do SC 1.4.3 do WCAG 2.2, com a fonte (W3C, Understanding SC 1.4.3). O Secondary e o Ghost desabilitados (3,12 e 3,19) seguem o mesmo registro de `components-content.json`.
- `DESIGN.md` e o cabeçalho do `css/tokens.css` em 2.20.8; `css/hope.css` reconstruído.

**Medido**
- `npm run design:lint`, antes e depois: 0 erros, 78 avisos, 1 informação, nos dois. Os seis `contrast-ratio` seguem seis. `card-description` passa de 1,95 para 1,08 (agora `#0D0D0F` contra preto) e `card-meta` de 3,35 para 1,95 (`#3D3D45` contra preto). Os outros quatro não mudaram (1,08, 1,95, 2,41 e 3,35). Os números novos são do mesmo artefato do linter (compara com preto), não do contraste real.
- Pares reais dos tokens novos: `card-description` (`text-primary`) 19,42 e 17,06 na página (Light e Dark, medido em `index.html`), 18,15 e 15,17 sobre `#F7F7F9` e `#242438` (calculado com os hex); `card-meta` (`text-secondary`) 10,76 e 8,37 na página e 10,06 e 7,44 sobre as superfícies (medido).
- `npm run docs:check`: 0 erros.

**Não registrado nesta versão**
- O card "coming soon" (`.case-card--placeholder` em `index.html`), tratado pelo Renan como componente inativo (SC 1.4.3), não ganhou registro de isenção: o mecanismo que o repositório usa (`docs/data/components-content.json`, uma chave por componente com página em `docs/components/`) não tem lugar para um card sem página, e o `docs:check` exige página para cada chave. Opções levadas ao Renan no relatório. O axe segue marcando esse card (5 nós no Light e 3 no Dark a 1366), porque nada nele mudou.

**Ainda em aberto (não faz parte desta versão)**
- O texto de ajuda do campo desabilitado (`#in-disabled-help` e `#in-disabled-filled-help` em `docs/components/input.html`), que o axe marca em 3,11 no Light e 3,18 no Dark.
- Os dois nós do `design-system.html` que o axe marca: `.ds-swatch__note` (1,58) e o texto dos itens do `logo-strip` (3,63).
- Os 70 avisos `orphaned-tokens`, o aviso `typography.code.note` e o mapa `motion` ignorado.
- Nada foi testado com leitor de tela.

## v2.20.7 · 27 de novembro de 2026 · brand-list alinhado ao Figma, literal do field.css em token e ARIA dos cards de case (PATCH)

**Versão escolhida: PATCH (2.20.6 para 2.20.7), em parte por analogia.** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Ajuste de valor" para o `brand-list` (marcador de 11 para 13px, line-height de 170% para 160%, a pedido do Figma) e "Correção de bug (contraste WCAG, token órfão, typo)" para o ARIA dos cards, lido como correção de acessibilidade, do mesmo tipo do contraste WCAG que a cláusula cita. Sem cláusula literal: (1) a troca do `1.6` do `field.css` por `var(--lh-160)`, que não muda valor nenhum (o token vale 1.6); (2) a remoção de uma regra de CSS morta (a seta do `brand-list`). Tratei as duas por analogia com "Ajuste de valor" e com os precedentes de limpeza de CSS sem mudança visual. Não é MINOR: nenhum componente, token, cor ou escala entra. `GOVERNANCE.md` não foi alterado.

**Alterado**
- `css/components/brand-list.css` e `css/components/persona.css` (commit `f4e40b1`): o `brand-list` segue o Figma (Persona, frames `brand-list/item`): marcador `content: "\2014"` (traço longo), marcador e texto em 13px (`--fs-body-sm`) Regular, line-height `var(--lh-160)` nos dois. A regra da seta `→` (`.brand-list li::before` com 12px, cor âncora e `margin-top: 2px`) estava morta e saiu; o `gap` e o `align-items` do `brand-list` passam a ser os que valiam na prática (`--space-2` e `baseline`; o `16px` e o `flex-start` antigos nunca apareciam). No `persona.css`, as três regras genéricas de `.persona__section ul` e `li` saíram (só o `brand-list` está nessas seções) e entraram duas regras que dizem só o que é preciso para vencer as regras de lista do `.case-section__body` (16px, 175%, gap 12px, marcador de 11px): `gap`, `font-size` e `line-height` do item, e `font-size` e `line-height` do marcador. Cores não mudaram: texto `--color-text-2`, marcador `--color-text-3` no Light e solar no Dark.
- `docs/data/accepted-divergences.json`: a regra `.persona .persona__section li` saiu da entrada "Airy body text at 170%", porque o código passou a ser igual ao Figma (160%). As outras seis regras da entrada continuam.
- `css/components/field.css` (commit `11dea47`): `min-height: calc(var(--space-6) + var(--fs-body-sm) * var(--lh-160))`, no lugar do `1.6` escrito à mão. `--lh-160` vale `1.6`. A verificação 16 não passou a seguir `calc()`.
- `index.html` (commit `0f3a36b`): a lista dos cards de case é `<ul class="cases-grid">` com `<li class="case-card ...">` em vez de `div role="list"` com `article role="listitem"` (o `article` não aceita o papel `listitem`). O CSS não dependia de `article`; `.cases-grid > .case-card:first-child` e o `animations.js` seguem valendo. `css/components/case-card.css` ganha `user-select: none` no `.case-card`, porque o `reset.css` devolve a seleção de texto aos `li` e isso chegaria às imagens e aos blocos do card. `design-system.html`: o card de exemplo (sem lista em volta) é `article` sem papel, e o blueprint diz como usar `ul` e `li` numa lista de cards. Os `role="list"` e `role="listitem"` de dentro do card (tags e métricas, em `div` e `span`) continuam, são válidos.
- `DESIGN.md` e o cabeçalho do `css/tokens.css` em 2.20.7; `css/hope.css` reconstruído; as páginas de docs regeradas (commit `36205d0`; entre elas o `docs/tokens.html`, que tinha ficado sem a entrada "Auth gate input keeps a 16px floor" da v2.20.6).

**Medido**
- axe-core 4.14.1, Light e Dark, 1366 e 390, antes e depois. `index.html`: `aria-allowed-role` 4 nós para 0; página inteira, Light 3 regras e 12 nós para 2 e 8, Dark 3 e 10 para 2 e 6 (a 1366; em 390 o Dark ficou em 3 e 12 para 2 e 8). `design-system.html`: `aria-allowed-role` 1 para 0 e `aria-required-parent` (crítico) 1 para 0; Light 5 regras e 11 nós para 3 e 9, Dark 4 e 5 para 2 e 3. Nenhuma violação nova. As outras quatro páginas não mudaram.
- `brand-list`, estilo computado de todos os elementos com `::before` e `::after`, por HTTP, `case-studies/dotz.html`, 390, 768 e 1366, Light e Dark, Chromium: 6 execuções, 2.958 elementos, 2.183.472 propriedades; controle base contra base: 0 diferenças. Todas as diferenças são esperadas e só de estas propriedades: marcador `font-size` 11 para 13px, `line-height` 18,7 para 20,8px, `margin-top` 2 para 0px e largura 9,9 para 11,7px; item `line-height` 22,1 para 20,8px e altura de cada `li` 44,19 para 41,59px (duas linhas), 66,28 para 62,39px (três) e 88,38 para 83,19px (quatro); `ul` `line-height` 18,2 para 20,8px. A página fica 27, 18 e 13 px mais curta em 390, 768 e 1366. O glifo do marcador já era o traço longo (U+2014) (veja a correção abaixo), por isso o conteúdo não mudou.
- `field.css`: `min-height` computado idêntico em todas as instâncias de `docs/components/input.html`, `textarea.html`, `select.html` e `index.html` (as quatro páginas), 390, 768 e 1366, Light e Dark: 16 execuções, 3.024 elementos, 2.101.144 propriedades, 0 diferenças, controle 0.
- Cards de case, `index.html`, `about.html` e `design-system.html` por HTTP: 3 larguras, Light e Dark. `index.html` (6 execuções, 2.268 elementos, 1.611.408 propriedades): a única diferença é `list-style-type` (`disc` para `none`, valor herdado que o `ul` zera, sem efeito porque nenhum elemento é `list-item`), controle 0; altura da página sem mudança. `design-system.html`: só a altura do bloco de código do blueprint, que ganhou duas linhas de comentário (777,8 para 796,5px); `about.html`: 0 diferenças.
- `npm run docs:check` passa (0 erros). `npm run design:lint`: 0 erros, 78 avisos, 1 informação, igual à v2.20.5.

**Correção do registro da v2.20.6**
- A entrada da v2.20.6 diz que, no `dotz.html`, o marcador do `brand-list` era um `–` de 13px vindo do `persona.css`. Estava errado: o marcador que aparecia era o traço longo (U+2014) de 11px, de `.case-section__body ul li::before` (especificidade maior que a regra do `persona.css`), e a regra do `persona.css` para o marcador nunca venceu. A entrada antiga não foi editada.

**Ainda em aberto (não faz parte desta versão)**
- Os 78 avisos do `design:lint`, a começar pelos seis pares de contraste.
- Nada foi testado com leitor de tela: o ARIA dos cards foi verificado só com o axe.
- `design-system.html` foi mantido, com as seções de componentes do site que a documentação ainda não cobre.
- `--shadow-sm` segue definido e sem uso em CSS ou HTML; o valor confere com o estilo `Shadow/sm` do Figma (`0 1px 3px`, `#0D0D0F` a 6%).

## v2.20.6 · 27 de novembro de 2026 · brand-list em --fs-body-sm, remoção do header status badge e verificação 16 do font-size (PATCH)

**Versão escolhida: PATCH (2.20.5 para 2.20.6), em parte por analogia.** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Ajuste de valor" para o `brand-list` (14px e 12px passam a 13px); "Melhoria de documentação sem mudança técnica" e "Adição de exemplo ou regra ao prosa do DESIGN.md" para o parágrafo novo do `DESIGN.md`. Duas partes não têm cláusula literal, e digo isso sem rodeio: (1) a verificação 16 é uma verificação nova em `scripts/`, que não muda componente, token nem valor, e passa a falhar o que já era regra; o precedente é a v2.17.2, a v2.20.2 (verificação 15) e a v2.20.5 (`design:lint`); (2) a remoção do `header__status-badge` não é "componente novo" (MINOR) nem nenhuma outra cláusula: nenhuma lista do MAJOR ou do MINOR fala em remover componente, e a lista do PATCH não fala em remoção. Tratei como PATCH por analogia porque o elemento estava com `display: none` e não tinha componente no Figma, então nenhuma página mostrava nada dele. Nenhum token foi removido. Se o Renan ler a remoção de um componente como mudança de outro peso, a classificação muda por decisão dele. `GOVERNANCE.md` não foi alterado.

**Alterado**
- `css/components/brand-list.css` (commit `f208b65`): o `font-size` do `.brand-list` (14px) e o do `.brand-list li::before` (12px) passam a `var(--fs-body-sm)` (13px). Decisão do Renan: os frames `brand-list` do Figma usam Body/Regular/body-sm (13px). A seta `→`, as cores e o espaçamento não mudaram. O único uso é `case-studies/dotz.html` (2 listas, 9 itens), dentro de `.persona__section`, onde as regras de `css/components/persona.css` já fixam o `li` em 13px e o marcador em `–` de 13px (mesma especificidade, vêm depois na ordem alfabética), então o texto e o marcador que se veem não mudaram. Mudou só o `font-size` do `ul` (14 para 13px) e, por derivar dele, o `line-height` do `ul` (`--lh-140` é razão: 19,6 para 18,2px). A altura de cada lista e da página não mudou.
- Removido o `header__status-badge` e o `status-pulse` (commit `eba8683`): `css/components/header-status-badge.css` (a regra e o `@keyframes status-pulse`, que mais ninguém usava); o bloco do `index.html` e do `about.html` (com o comentário "remove once portfolio is live"); no `design-system.html`, a seção "header__status-badge + status-pulse", o badge e a frase sobre ele no preview do nav, e o HTML e a especificação CSS do blueprint do nav; no `DESIGN.md`, a chave `header-status-badge` do front matter (e seu comentário). Nenhum JS lia ou escrevia o badge, e nenhuma página o mostrava (`display: none`). O `css/hope.css` foi reconstruído (65 fontes) e as páginas de docs regeradas.
- `scripts/check-docs.mjs`, verificação 16 (commit `2ff4bc5`): lê todo `font-size` das mesmas fontes da 15 (css/, `docs/*.css`, `<style>` e `style` das páginas) e o tamanho dentro do shorthand `font`. Passa: `var(--fs-*)`, `inherit`, `initial`, `unset`, `revert`, `revert-layer` e `var()` de outra custom property (não seguido). Falha: literal em `px` ou `rem` igual a um valor de `--fs-*` (a mensagem diz o token; cada ponta de `clamp()` conta), literal ou expressão sem token e sem entrada aceita, palavra-chave que não é neutra, e `--fs-*` sozinho como valor de outra propriedade. Corrigido junto: o `fontParts` lia um peso `var(--fw-*)` como se fosse o tamanho do shorthand.
- `docs/data/accepted-divergences.json`: uma entrada nova, "Auth gate input keeps a 16px floor", com `.auth-gate__input` em `css/auth.css`, `property: "font-size"` e o valor `max(16px, var(--fs-body))`. O piso de 16px evita o zoom automático do iOS Safari no foco; hoje é igual ao `--fs-body`. Decisão do Renan em 27/11/2026, D-70. Nenhuma outra entrada.
- `DESIGN.md`: parágrafo "Verificação do `font-size` (v2.20.6)" ao lado da subseção da verificação 15, com o que a 16 não vê (JavaScript, `content`, `--fs-*` dentro de `calc()`); a frase "Não olha `font-size`" da subseção da 15 saiu. Versão 2.20.6 no `DESIGN.md` e no cabeçalho do `css/tokens.css`.

**Medido**
- `brand-list`, estilo computado de todos os elementos com `::before` e `::after`, por HTTP, `case-studies/dotz.html`, 390, 768 e 1366, Light e Dark, Chromium: 6 execuções, 2.958 elementos, 2.183.472 propriedades; 12 diferenças, todas esperadas (os dois `ul.brand-list` por execução: `font-size` 14 para 13px e `line-height` 19,6 para 18,2px); controle base contra base: 0 diferenças; altura da página e de cada `ul` e `li` sem mudança (mesma altura em px).
- Remoção do badge, mesmo método, 8 páginas (as 6 do site, `docs/tokens.html` e `docs/components/button.html`), 390, 768 e 1366 nas do site e 390 e 1366 nas de docs, Light e Dark: 44 execuções, 48.078 elementos, 33.708.176 propriedades; controle: 0 diferenças. `index.html`, `about.html`, os três cases, `docs/components/button.html`: 0 diferenças (o badge, escondido, ficou fora da base). As 100 diferenças restantes são esperadas e estão em duas páginas: `design-system.html` (a seção removida: a página fica 408, 410 e 416 px mais curta em 390, 768 e 1366, e só mudam as alturas de `body`, `.ds-layout` e `main`) e `docs/tokens.html` (o `--shadow-sm`, que só o badge usava, passa a "unused": 54 para 55 tokens sem uso; a página fica 15 px mais alta em 390 e 4 px em 1366).
- Verificação 16: 189 usos de `font-size` conferidos (186 com `--fs-*`, 2 `inherit`, 1 literal aceito), 0 erros. Teste numa cópia da árvore fora do repositório (a cópia passava antes), com uma violação por vez: literal igual a token (`13px`, `52px`), literal sem token (`15px`, no CSS e em estilo inline), `--fs-*` em outra propriedade (`width`), valor aceito alterado (`max(18px, ...)`), seletor aceito trocado, palavra-chave não neutra (`smaller`), shorthand `font` com tamanho literal: todos falharam com a mensagem esperada. `inherit`, `initial`, `unset`, `revert` e o shorthand com token passaram. A cópia foi apagada.

**Ainda em aberto (não faz parte desta versão)**
- Os 78 avisos do `design:lint`, o link vazio `a.case-card__visual` do `design-system.html` e o problema de ARIA em `.case-card[role="listitem"]` seguem como estavam.
- `css/components/field.css:98` usa `--fs-body-sm` dentro de `calc()` no `min-height` de `.input, .textarea, .select`: a verificação 16 não segue `calc()`, então não aparece nem falha.
- O `.brand-list` do Figma tem line-height de 160%, e o código dá 170% (`.persona__section li`) onde ele é usado; o marcador do Figma é um traço longo e o do código é `–`. Não foi mexido.
- `--shadow-sm` ficou sem uso depois da remoção do badge; o token foi mantido.

## v2.20.5 · 27 de novembro de 2026 · Ícones decorativos do design-system.html, script design:lint e inventário de font-size (PATCH)

**Versão escolhida: PATCH (2.20.4 para 2.20.5), uma leitura por analogia.** Cláusulas da seção 3 do `GOVERNANCE.md` (v1.8), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Correção de bug (contraste WCAG, token órfão, typo)" para o `aria-hidden` nos quatro ícones decorativos (um defeito de acessibilidade, que a lista de exemplos da cláusula não nomeia), e "Melhoria de documentação sem mudança técnica" para o script `design:lint` e a linha no `scripts/README.md`. Nenhuma cláusula nomeia um script de verificação novo; o precedente é a v2.17.2 (só `scripts/`, PATCH). Nenhum token, valor, componente ou regra do design system mudou. O `GOVERNANCE.md` não foi tocado.

**Alterado**
- `design-system.html`: `aria-hidden="true"` nos quatro ícones dos cards `result-card` e `skill-card--metric` (linhas 1452, 1459, 1525 e 1532 antes da mudança). Todos decorativos: cada um fica num chip ao lado de título ou valor e texto visíveis que carregam o sentido. Nada de estilo mudou.
- `package.json`: o script `design:lint`, que roda `@google/design.md` 0.4.0 em `design-organization/DESIGN.md` por `npm exec`, sem entrar nas dependências. Usa o alias `designmd`: no Windows o `npx` com o bin `design.md` (com ponto) termina sem imprimir nada. `scripts/README.md` ganhou a linha do script.

**Medido**
- `design-system.html`, estilo computado de todos os elementos, com `::before` e `::after`, servido por HTTP, em 1366 e 390, Light e Dark, com controle base contra base (Chromium): 4 execuções, 2.896 elementos, 2.004.032 propriedades comparadas, 0 diferenças, 0 no controle, altura da página igual.
- axe-core 4.14.1 em `design-system.html`, antes e depois: Light 5 regras e 11 nós, Dark 4 regras e 5 nós, nas duas larguras, sem mudança. O axe não marca os ícones sem `aria-hidden`; o `aria-hidden` evita que leitores de tela os anunciem. As regras que continuam abertas ficam como estavam: `aria-required-parent` (crítica) e `aria-allowed-role` no `.case-card[role="listitem"]`, `color-contrast` em notas do Solar e itens do `logo-strip` (só no Light), `landmark-banner-is-top-level` e `region`.
- `npm run design:lint` no `DESIGN.md`: 0 erros, 78 avisos, 1 informação. 70 são `orphaned-tokens` (tokens de cor que nenhum componente referencia, entre eles os sufixados `-dark`, que o `DESIGN.md` já documenta como esperados), 6 são `contrast-ratio` (`button-secondary`, `button-ghost`, `button-disabled`, `card-description`, `card-meta` e `input-placeholder`), 1 é `typography.code.note` (propriedade `note` que o formato não reconhece) e 1 é o mapa `motion` (parece mapa de tokens, mas não é chave do esquema e será ignorado por `export`). A informação é o resumo: 144 cores, 12 escalas de tipografia, 6 níveis de raio, 9 tokens de espaçamento e 37 componentes. Nenhum achado foi corrigido.
- Inventário de `font-size` em `css/` (fontes, sem o `hope.css` gerado): 135 usos em 69 arquivos, 125 com `--fs-*`, 3 com `inherit` ou `medium`, 1 composto e 6 literais. Três dos literais (`1em`, `80%`, `75%`) estão no preflight vendorizado do Tailwind. Nenhum literal tem token exato: nada foi trocado.

**Não alterado (decisões para Renan)**
- `css/components/brand-list.css:16` (`.brand-list`, 14px, usado em `case-studies/dotz.html`) e `:31` (o `→` do `li::before`, 12px): sem token exato (o mais próximo é `--fs-body-sm`, 13px) e sem estilo de texto do Figma nesses tamanhos.
- `css/components/header-status-badge.css:22` (`.header__status-badge`, 10px, usado em `index.html`, `about.html` e `design-system.html`): o token mais próximo é `--fs-body-xs` ou `--fs-label`, 11px, um pixel acima. Trocar mudaria o desenho.
- `css/auth.css:235` (`.auth-gate__input`, `max(16px, var(--fs-body))`): hoje calcula 16px, o mesmo valor de `--fs-body`, mas o comentário diz que o piso de 16px evita o zoom automático do iOS Safari no foco. Trocar por `var(--fs-body)` tiraria o piso se o token mudasse. A página do portão (`js/auth.js`) não é carregada por nenhuma página publicada.
- A verificação de literais do `docs:check` (D-52) não cobre `font-size`, e estender faria os quatro itens acima falharem sem uma decisão.
- `design-system.html`: o link `a.case-card__visual` (linha 1328) não tem texto, mas já está com `aria-hidden="true"` e `tabindex="-1"`, e o axe não o marca. Não dei nome a ele; ver a pergunta no relatório.

**Escolhas**
- Os "27 ícones e 1 link" de contagens anteriores eram de todas as páginas: em `design-system.html` são 4 ícones e 1 link.
- O `design:lint` usa a versão fixa 0.4.0, porque o formato está em `alpha` e muda.

## v2.20.4 · 27 de novembro de 2026 · Regras de logo do Brandbook, logo do header em 130 por 36 e três correções (PATCH)

**Versão escolhida: PATCH (2.20.3 para 2.20.4).** Cláusulas citadas da seção 3 do `GOVERNANCE.md` (v1.8), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Melhoria de documentação sem mudança técnica" (as regras de logo, o comentário do `skill-card-metric` e a nota do Icon Button), "Ajuste de valor" (o logo do header de 28 para 36 px de altura, alinhado ao Figma) e "Adição de exemplo ou regra ao prosa do DESIGN.md" (as regras do Brandbook). Nenhuma cláusula descreve exatamente alinhar um valor do código ao Figma depois de uma medição, então a leitura é por analogia com "Ajuste de valor", como nas versões 2.20.2 e 2.20.3. Renan decidiu os itens.

**Alterado**
- `DESIGN.md`, Do's and Don'ts (commit 1 de 4, `4363cec`): as regras do Brandbook, cap. 06 ("Espaçamento e tamanhos", lido em 27/11/2026): área de proteção igual à altura do ícone solar nos quatro lados, tamanhos mínimos no digital (logo completo 120 px de largura, ícone 24 px como favicon, ícone como avatar 32 px recomendado) e em impressão (25 mm, 8 mm e 20 mm recomendado em cartão de visita ou currículo), e abaixo do mínimo usar só o ícone. O texto não diz que o site cumpre as regras.
- `css/site/header.css` (commit 2 de 4, `82b82f1`): `.nav__logo img` vai de 28 px de altura (cerca de 101 px de largura, abaixo dos 120 px do Brandbook) para 130 por 36, o tamanho do nó `logo-light-mode 1` do componente `Header` no Figma (Portfolio Components, `6:1016`). Literal com comentário apontando o nó, sem token. O Figma guarda valores (D-01) e o Brandbook guarda identidade, então o código andou até o Figma. `css/hope.css` regenerado.
- Commit 3 de 4 (`5ca3a1e`): o comentário do `skill-card-metric` no `DESIGN.md` agora diz o que o código faz (`--color-bg-alt`, que é `--color-surface` `#F7F7F9` no Light e `--color-night-800` `#242438` no Dark); `font-style: italic` removido de `.ds-swatch__note` em `design-system.html`; Icon Button volta para a lista do Figma na subseção "Borda dentro da caixa" (`strokesIncludedInLayout` falso em Button, Icon Button e Badge, lido no Figma Core em 23/11/2026), e o fato do CSS (44 por 44 em `border-box`) fica numa frase à parte. Nenhum CSS foi alterado por causa do `skill-card`.

**Onde o logo aparece (antes de mudar)**
- Só em `.nav__logo` (`logo-light-mode.svg` e `logo-dark-mode.svg`, um visível por tema): 101,1 por 28 px em 1280, 768 e 390, nas 41 páginas medidas (6 do site e 35 dos docs). Nenhum outro uso de logo completo, nem no rodapé. O favicon usa `logo-icon.svg`, com o tamanho decidido pelo navegador. Nada abaixo de 120 px de largura sobrou fora do que foi alterado.

**Medido**
- Header em 1280, 768 e 390, antes e depois, nas seis páginas do site, Light e Dark (36 execuções): altura 64 px nas 36, sem quebra de linha no nav, sem overflow horizontal, altura da página igual. A menor folga entre o logo e o item seguinte depois da mudança é 136,6 px (em 768); em 390 o logo de 130 px convive com o hambúrguer com 192 px de folga.
- Estilo computado de todos os elementos, com `::before` e `::after`, contra o commit 1, nas seis páginas, 3 larguras, Light e Dark, com controle base contra base (Chromium): 0 falhas e 0 diferenças no controle. As diferenças esperadas são o link do logo e as duas imagens (3 elementos em cada uma das 36 execuções), mais o `margin-inline-start` automático de `.nav__controls`, que absorve os 28,9 px (130 menos 101,1). Todo o resto são diferenças de no máximo 0,11 px na largura de elementos de texto, sem mudança de altura de página.
- Recortes do header antes e depois, abertos em `index.html` e em `case-studies/dotz.html`, em 1280 e em 390: o logo maior, o header, os links e o hambúrguer nos mesmos lugares.
- `design-system.html`, estilo computado só nessa página (1280, 768, 390, Light e Dark, com controle): a única diferença é `font-style` nos dois `span.ds-swatch__note` de cada execução (12 no total); nenhuma propriedade resolvida pelo layout, nenhuma altura de página. Em 1280 Light o controle variou em 8 elementos (largura em sub-pixel) e nenhum tem a ver com `font-style`.
- `--color-bg-alt` no `.skill-card--metric` de `dotz.html`: `rgb(247, 247, 249)` no Light e `rgb(36, 36, 56)` no Dark.

**Não verificado**
- As regras do Brandbook são regras de identidade que só o Brandbook confirma; elas foram escritas como foram lidas. O código só foi verificado nesta versão para o logo do header (130 por 36, acima dos 120 px). O ícone de 24 px do favicon e o avatar de 32 px recomendado não foram medidos.

**Escolhas**
- O prompt falava em 28 px de altura e cerca de 101 px de largura, e foi o que a medição deu. Usei 130 por 36 literal, com largura explícita de 130 px em vez de `auto`, como no nó do Figma (a razão do arquivo daria 129,98 px).
- O `GOVERNANCE.md` não mudou (continua na 1.8): nenhuma regra dele foi adicionada ou removida.

## v2.20.3 · 27 de novembro de 2026 · Itálico removido, regras do DESIGN-IMPLEMENTATION migradas e o arquivo removido (PATCH)

**Versão escolhida: PATCH (2.20.2 para 2.20.3).** Cláusulas citadas da seção 3 do `GOVERNANCE.md` (v1.7), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Correção de bug" (os dois usos de itálico contrariavam a regra "Itálico nunca" do `DESIGN.md`), "Melhoria de documentação sem mudança técnica" (as regras migradas e os ponteiros) e "Adição de exemplo ou regra ao prosa do DESIGN.md" (as subseções novas). Nenhuma cláusula nomeia a remoção de um documento, então a classificação é uma leitura por analogia, como na v2.20.2; os precedentes são a v2.20.2 e a v2.17.2. Renan decidiu em 26/11/2026, a partir da auditoria do Prompt 41, e concordou com o PATCH. O `GOVERNANCE.md` vai de 1.7 para 1.8 (MINOR) pela sua própria cláusula "uma regra é adicionada ou removida": saem a regra de anexar o arquivo ao agente e um nível da precedência.

**Alterado (commit 1 de 3, CSS)**
- `css/components/case-card.css`: `.case-card__status` perde `font-style: italic` (nenhum elemento do HTML ou do JavaScript usa a classe). `css/components/persona.css`: `.persona__quote p` perde `font-style: italic` (seis citações em `case-studies/dotz.html`). As duas regras continuam com as outras declarações. `css/hope.css` regenerado. (O prompt apontava `css/site/persona.css`; a regra mora em `css/components/persona.css`.)

**Migrado para o `DESIGN.md` e o `GOVERNANCE.md` (commit 2 de 3)**
- `DESIGN.md`, Shapes: a subseção "Borda dentro da caixa" (ler `strokesIncludedInLayout` antes de decidir, descontar a borda do padding com `calc()` quando o traço não entra no tamanho, largura de borda por estado com custom property e `min-height`, nunca `box-shadow: inset` para borda, e as larguras soltas). A conferência por componente fica nos comentários do CSS de cada um. A mesma regra ganha um ponteiro na seção 12.3 do `GOVERNANCE.md`.
- `DESIGN.md`, Overview: uma linha de tom de voz. Do's and Don'ts: fundos do logo, `alt` e nome acessível, ordem dos headings e skip link como primeiro elemento do `<body>`. Components: uso de ícones, ao lado da linha da Phosphor. Subseção nova "Nomenclatura no código".
- `css/tokens.css`: o comentário do `--color-bg-scrim-strong` diz para não escrever o `rgba` à mão. O comentário da escala de z-index já trazia a razão dos degraus de 100 e não precisou de mudança.
- Ponteiros trocados: `DESIGN.md` (6), `GOVERNANCE.md` (contexto do agente, template de prompt, papéis, lista de fontes canônicas, checklist do componente novo), `PATTERNS.md` (3) e os comentários de `alert.css`, `badge.css`, `field.css` e `tokens.css`. `css/hope.css` e as duas saídas geradas do comentário de token (`docs/tokens.html` e `docs/data/tokens.json`) regenerados.

**Removido (commit 3 de 3)**
- `design-organization/DESIGN-IMPLEMENTATION.md`. Nada o lia (nenhum script, verificação, CI ou hook). No `GOVERNANCE.md`: o nível 3 da precedência, a linha da árvore de arquivos, e a versão 1.8. Nenhuma regra dizia para atualizar o arquivo a cada release. O `vercel.json` não muda: o cabeçalho `noindex` continua cobrindo os demais arquivos de `design-organization/`.
- Descartado de propósito: o CSS em bloco das seções 4 a 19 e 25, as classes que nunca foram implementadas (`.btn--tertiary`, `.badge--error`, `.card`, `.container--sm` e outras), a tabela de contraste (seção 3, derivada dos valores dos tokens) e as tabelas de valores dos Lotes 3 e 4 (seção 23, o Figma é canônico para valores).
- **Para recuperar o arquivo inteiro:** `git show a69105b:design-organization/DESIGN-IMPLEMENTATION.md`. `a69105b` é o último commit em que ele existe.

**Não escrito (não verificável ou contrariado pelo código)**
- Tamanhos mínimos do logo (120 px de largura e 24 px o ícone): o header usa 28 px de altura, cerca de 101 px de largura, abaixo dos 120 px. Área de proteção: não aparece no código. As duas regras precisam ser conferidas com o Brandbook, que tem precedência. `aria-label` no SVG inline do logo: nenhuma página usa o logo em SVG inline, todas usam `<img alt>`.
- "Lucide recomendada" (a biblioteca é a Phosphor), setas como assinatura da marca (sem suporte no código nem no `DESIGN.md`), `data-state` como convenção de estado (o código usa `.is-*` e `data-state` não existe), sufixo `-dark` nos tokens do CSS (o CSS usa `[data-theme="dark"]`), prefixo `is` ou `has` em booleanos do JavaScript (o código usa `opened`), "componentes carregam função, não aparência" (existem `.case-card--glass`, `.btn--ghost` e `.badge--anchor`), Icon Button entre os componentes com `strokesIncludedInLayout: false` (o CSS fixa 44 por 44 em `border-box`), PascalCase para componentes React (não há React) e os prefixos `get` e `is` em funções.
- O `DESIGN.md` dizia "sem token CSS ainda" para Stroke/medium e Stroke/accent, mas `--border-width-medium` e `--border-width-accent` existem: corrigido na tabela da escala de stroke.

**Medido**
- Itálico, antes de editar: `font-style: italic` em três lugares fora do arquivo removido: `case-card.css:118`, `persona.css:224` e `design-system.html:219` (`.ds-swatch__note`). Nenhum `<em>`, `<i>`, `<cite>`, `<dfn>`, `<var>` ou `<address>` em HTML, JavaScript ou dados. O utilitário `.italic` do `css/output.css` (Tailwind, gerado) existe e nenhum HTML o usa.
- Estilo computado de todos os elementos, com `::before` e `::after`, contra a `a524e7e`, nas seis páginas do site, em 1280, 768 e 390, Light e Dark (36 execuções, Chromium), com controle base contra base: a única diferença é `font-style` em 7 elementos por execução de `dotz.html` (os parágrafos das citações e um `strong`), 42 no total. Nenhuma propriedade resolvida pelo layout mudou e nenhuma altura de página mudou. Em 3 execuções o controle também variou (0,06 px de largura nos mesmos elementos, ruído de renderização do texto): 19 diferenças ali coincidem com o controle e nenhuma toca `font-style`.
- Commit 2: os cinco arquivos de CSS alterados (`alert.css`, `badge.css`, `field.css`, `tokens.css` e `hope.css`) são idênticos aos do commit 1 depois de remover os comentários.
- `box-shadow: inset` em cores forçadas, no Chromium: com `forced-colors: active` o `box-shadow` inset calcula `none` e a `border` fica.
- Contagens para a convenção de estado: `.is-visible` 7, `.is-active` 4, `.is-open` 3 e `.is-zoomable` 2 nos seletores do CSS (sem comentários, sem arquivos gerados); `data-state` em nenhum arquivo.
- Acessibilidade nas 41 páginas (6 do site e 35 dos docs): skip link como primeiro elemento do `<body>` em 40, e `design-system.html` não tem; nenhuma `<img>` sem `alt`, nenhum botão sem nome, nenhum salto de heading; um link `href="#"` sem nome em `design-system.html`. Ícones (256 SVGs nas 6 páginas do site e nas 33 dos componentes): 253 na grade `0 0 256 256`, três em `0 0 24 24` (`sb-home-redesign.html`), 229 com `aria-hidden` e 27 sem `aria-hidden` e sem nome.

**Backlog (não alterado)**
- `design-system.html`: `font-style: italic` em `.ds-swatch__note` (linha 219, estilo da própria página, fora dos dois usos decididos), sem skip link, com um link sem nome.
- `.skill-card--metric`: o CSS usa `--color-bg-alt` e Renan decidiu que o CSS está certo. O comentário do YAML em `DESIGN.md` (no bloco `skill-card-metric` do YAML) ainda diz "Sprint 2 spec: background-color: var(--color-ink)" e "dark mode inverts to light background", e o YAML logo abaixo diz `background-alt`. Não foi alterado.
- Os 27 SVGs de ícone sem `aria-hidden` e os três em outra grade, nas páginas de case.

**Escolhas**
- O prompt pedia três nomes de classe de estado e o código tem quatro: `.is-zoomable` também entra na lista.
- `.persona__quote p` e `.case-card__status` foram os dois usos de itálico decididos. `design-system.html:219` e o utilitário `.italic` do Tailwind ficaram como estavam, por não estarem na lista.
- Verificar o pedido de lint do `DESIGN.md` não foi possível: o projeto não tem comando para ele e o pacote não está instalado (`node_modules/@google` não existe), e nada foi instalado.

## v2.20.2 · 26 de novembro de 2026 · Verificação dos literais de peso, line height e letter-spacing, e nota sobre o Firefox (PATCH)

**Versão escolhida: PATCH (2.20.1 para 2.20.2).** Cláusulas citadas da seção 3 do `GOVERNANCE.md` (v1.7), em "PATCH (v1.1.X)", cujo subtítulo é "refinamento": "Melhoria de documentação sem mudança técnica" (a nota do Firefox em `scripts/README.md` e a subseção do `DESIGN.md`) e "Adição de exemplo ou regra ao prosa do DESIGN.md" (a regra da verificação, escrita no `DESIGN.md`). Nenhuma cláusula nomeia uma verificação nova em `scripts/`, então não há correspondência literal para ela: ela não muda componente, token, valor nem regra do design system, só passa a falhar o que já era regra (D-52). O precedente é a v2.17.2, também PATCH para mudança só em `scripts/` e nos docs, e antes dela a v2.8.1. Não é MINOR porque nenhum item da lista do MINOR (componente novo, família de tokens, cor, expansão de escala) se aplica. Se o Renan preferir que ferramenta de verificação não ganhe versão, esta entrada vira nota sem número e as strings de versão voltam para 2.20.1.

**Adicionado**
- `scripts/check-docs.mjs`, verificação 15. Lê `font-weight`, `line-height` e `letter-spacing`, e o peso e a altura de linha do shorthand `font`, no mesmo escopo da verificação 12 (fontes de `css/`, `docs/*.css`, `<style>` e `style` das páginas). Falha em: literal igual ao valor de um token (a mensagem diz o token), token de outra propriedade, e literal que não é igual a nenhum token e não tem entrada `scope: "rule"` com arquivo, seletor, `property` e valor (comparado como número). Entradas `pending` passam e saem numa lista à parte. Estilo inline casa por arquivo e tag, com `count`. Fora do escopo, e impressos na saída: `css/hope.css` e `css/output.css` (gerados) e `css/preflight-nomono.css` (preflight do Tailwind 4.3.0 vendorizado, lista `TYPO_VENDORED`; decisão do Renan).
- `docs/data/accepted-divergences.json`: o campo `property` nas 7 regras das duas entradas que cobrem literais (a de tracking pequeno aceita e a do portão de autenticação pendente) e `count: 8` na regra do estilo inline de `design-system.html`. Os textos de `value` não mudaram.
- `scripts/README.md`: a nota de que as capturas do Firefox (do Playwright e do próprio `--screenshot`) não incluem `backdrop-filter`: 0 pixels mudaram na captura contra 124.773 numa captura do sistema da mesma janela (Prompt 39). A explicação, um caminho de captura que não passa pelo WebRender, é hipótese apoiada, não provada.
- `DESIGN.md`: a subseção "Verificação dos literais tipográficos" com as regras e os limites.

**Não alterado (provado)**
- Nenhum CSS, JavaScript, token ou página mudou. O `git diff` contra a `main` só tem `scripts/`, `docs/data/accepted-divergences.json` e `design-organization/`. Nenhum literal do CSS é igual a um token (grupo vazio), então não havia o que trocar. Por isso **não rodei** a comparação do estilo computado (método do Prompt 30) nem a suíte de estados abertos: sem mudança de CSS não há o que comparar.

**Medido**
- Levantamento antes da verificação (470 declarações de `font-weight`, `line-height`, `letter-spacing`, `font` e `font-size` em 70 arquivos CSS e 41 HTML): token 247, neutro 12, literal igual a token 0, literal sem token 17 (4 no preflight, 3 pendentes, 2 aceitos em CSS e 8 aceitos inline), token em outra propriedade 0.
- Com a verificação: 268 usos conferidos em 110 arquivos, token 247, neutros 8, literais aceitos 10, pendentes 3, 0 erros. `npm run docs:check` passa.
- Testes da verificação numa cópia da árvore fora do repositório (a cópia passava antes), com uma violação deliberada de cada tipo: 13 erros, todos esperados (token na propriedade errada, literal igual a token, literal sem token e sem entrada em CSS e inline, `font` com literal, `0.07em` no lugar do `0.06em` aceito, e uma ocorrência inline a mais). `font: inherit`, `line-height: 1` e `letter-spacing: 0` passaram, e as três entradas `pending` passaram e saíram na lista. A cópia foi apagada.

**Backlog (não alterado)**
- `font-size` sem token (a verificação não o exige): `css/components/brand-list.css:16` (`14px`) e `:31` (`12px`), `css/components/header-status-badge.css:22` (`10px`), e o composto `max(16px, var(--fs-body))` em `css/auth.css:235`. Os três literais do preflight do Tailwind (`1em`, `80%`, `75%`) são vendorizados.
- Os blocos de código do `DESIGN-IMPLEMENTATION.md` citam valores de CSS e boa parte já não bate com o CSS atual (levantamento da seção 5 do Prompt 40, no relatório); não foi construído nada.

**Escolhas**
- Um literal aceito só cobre o que tem `property` na regra. As regras sem `property` (as que listam um token) continuam sem cobrir literal nenhum.
- A verificação ignora comentários HTML e o conteúdo de `<script>` ao ler estilos inline, o que a verificação 12 não faz. É um pouco mais estrita contra falso positivo, e não mudou nenhum resultado medido.
- Uma regra aceita que já não casa com nenhuma declaração imprime um aviso, não falha.

## v2.20.1 · 26 de novembro de 2026 · Tooltip inverte contra o contêiner que corta (PATCH)

**Versão escolhida: PATCH (2.20.0 para 2.20.1).** Cláusula citada da seção 3 do `GOVERNANCE.md` (v1.7): em "PATCH (v1.1.X)", cujo subtítulo é "refinamento", o item "Correção de bug". O balão do Tooltip cortado pelo `overflow: hidden` do Modal e do Bottom Sheet (40%, 18% e 9% visíveis em três casos medidos na v2.20.0) é um defeito de comportamento. Os exemplos que o `GOVERNANCE.md` dá para esse item são contraste WCAG, token órfão e typo, então aplico a cláusula por analogia, sem casamento literal. Não há componente novo, módulo novo, token novo nem atributo novo para quem escreve a marcação: a opção `clip` do `js/position.js` é interna e só o Tooltip a passa. Se Renan entender que mudar o comportamento de posição de um componente é adição funcional, a alternativa é MINOR (2.21.0).

**Alterado**
- `js/position.js`: a opção `clip: true` (nos padrões que o Tooltip passa e no `TOOLTIP_DEFAULTS` das demos `data-anchor`). O retângulo da inversão e do deslocamento passa a ser a viewport cruzada com a caixa de preenchimento de cada ancestral que corta o painel (`overflow`, `overflow-x` ou `overflow-y` diferente de `visible`), com a mesma margem de `--space-4` na borda do contêiner. Os ancestrais que contam são os da cadeia de blocos contêineres do painel: de um elemento absoluto vai-se ao pai posicionado (`offsetParent`), dos demais ao pai, um elemento fixo encerra a busca, e `<body>` e `<html>` ficam com a viewport. Por isso, num Tooltip dentro do corpo que rola do Modal, quem corta é o diálogo, não o corpo (o painel absoluto tem o Modal como bloco contêiner). `compute()` aceita limites `{ left, top, width, height }` (left e top valem 0 por padrão, o que reproduz o cálculo anterior). Se nenhum lado cabe, vale a regra de antes: o lado com mais espaço.
- `js/tooltip.js`: passa `clip: true`.
- Docs do Tooltip: a regra do contêiner que corta na seção Positioning, um especime vivo em um quadro com `overflow: hidden` (`.docs-clip-frame` em `docs/docs.css`; o gerador ganhou o campo `clipFrame`) e o texto de Behavior sobre os diálogos. `DESIGN.md`: uma regra curta do Tooltip, mantido o texto C3 de Popover e Menu.
- Lacuna `tooltip-clipped-in-dialog` fechada só para o que foi medido (abaixo), com o que continua aberto escrito nela.

**Não alterado (provado)**
- Menu, Popover, painel do Breadcrumb: os 56 casos de posição rodados na `main` (2.20.0) e no branch dão as mesmas linhas, com os mesmos valores numéricos (retângulos do painel e do gatilho). Eles não passam `clip`, e `compute()` sem `left` e `top` reproduz o cálculo anterior.
- Nenhum `overflow`, layout ou CSS do Modal e do Bottom Sheet mudou.

**Medido (Chromium, Light, 1280 e 390 de largura)**
- Tabela do Prompt 36 repetida (parcela visível do balão, amostrada em grade, com a posição usada): 24 de 24 casos com 100% visível. Antes: X do Modal em Top 40% e em Right 18% (1280), Icon Button no corpo do Modal em Left 9% (1280). Agora o X do Modal pedindo Top usa Bottom e pedindo Right usa Left, e o Icon Button no corpo do Modal pedindo Left usa Right; os demais ficam na posição pedida (Left no Icon Button do Bottom Sheet também inverte para Right, como antes). A seta fica a 0,0 px do centro do gatilho nos 24 casos, sem nenhum caso com limite.
- Corpo do Modal que rola (viewport de 520 px de altura, `scrollHeight` 1217 contra `clientHeight` 347): gatilho no meio do corpo, Top, 100%; gatilho a 20 px da borda de baixo do corpo, Top, 100%; com o Bottom pedido nesse mesmo gatilho, o balão vai abaixo, 100% visível, e cobre 16,1 px do rodapé do Modal (medido, não alterado); rolagem de 30 px do corpo com o tooltip aberto por foco: o gatilho andou 30 px e o tooltip o acompanhou a 8 px; gatilho meio fora do corpo, embaixo (Top, 100%) e em cima (Bottom, 100%): o tooltip continua ligado ao gatilho e inteiro, por cima do diálogo (observado, não alterado).
- Quadro com `overflow: hidden`: o especime pede Top, o gatilho fica a 8 px da borda de cima do quadro, e ele usa Bottom, 100% visível, em 1280 e em 390.
- Regressão: os 38 testes do Tooltip da v2.20.0 (tempo 305,1 ms com o mouse e 318,3 ms com o teclado, fechamento 0,8 ms, hoverable, teclado, toque, seta a 1 px onde não há limite, inversões e bordas) e o Esc dentro de Modal e Bottom Sheet passam; o teclado do Menu e do Breadcrumb é idêntico ao da `main`.

**Escolhas**
- Margem na borda do contêiner: `--space-4`, a mesma da viewport. Nenhum caso medido ficou sem posição válida por causa disso, então não a reduzi. Um contêiner sem lado que caiba (não medido) cai na regra do lado com mais espaço.
- Interpretei "o ancestral mais próximo que corta" como os ancestrais do painel, na cadeia de blocos contêineres, porque são eles que de fato cortam o balão. Usar os ancestrais do gatilho teria dado o corpo do Modal (menor que o diálogo) como limite sem que ele corte o balão.
- Não escondi o tooltip quando o gatilho sai do corpo que rola: ele fica ligado ao gatilho; só registrei o que acontece.

**Não verificado**
- Firefox, WebKit, toque real, leitor de tela e tema Dark (só Chromium e Light).
- Contêiner sem nenhum lado que caiba; contêiner que corta mas não é o bloco contêiner do painel em casos mais complexos (transform no meio da cadeia, `overflow: clip`).

---

## v2.20.0 · 25 de novembro de 2026 · Tooltip com gatilho, seta que acompanha o gatilho e regra dos diálogos (MINOR)

**Versão escolhida: MINOR (2.19.0 para 2.20.0).** Cláusula citada da seção 3 do `GOVERNANCE.md` (v1.7): a seção "MINOR (v1.X.0)", cujo subtítulo é "adição funcional". Nenhum dos quatro itens do MINOR cobre literalmente a mudança (não há componente novo, família de tokens nem cor nova). A mudança acrescenta comportamento de gatilho e um módulo novo (`js/tooltip.js`) a um componente que já existia; PATCH (itens "Correção de bug", "Ajuste de valor", "Melhoria de documentação sem mudança técnica", "Adição de exemplo ou regra ao prosa do DESIGN.md") cobriria só a seta e as frases de documentação. Mesma leitura da v2.19.0; se Renan ler a seção de outro modo, a alternativa é PATCH.

**Adicionado**
- `js/tooltip.js`: o Tooltip passa a ser um componente de verdade, só com mouse e foco de teclado. Gancho de inicialização: `data-tooltip-trigger` no gatilho (como o `data-popover-trigger` do Popover), com `aria-describedby` apontando o tooltip (`role="tooltip"`). O tooltip começa com `hidden`. Abre 300 ms depois do hover (mouse e caneta) ou do foco `:focus-visible`; fecha logo que o gatilho e o tooltip ficam sem hover e sem foco; fica enquanto houver hover ou foco, sem timeout. `SHOW_DELAY_MS` (300) e `HIDE_DELAY_MS` (0) são constantes nomeadas no topo do arquivo e decisão de produto do Renan, sem padrão por trás (lacuna `tooltip-delay-values`).
- Hoverable (WCAG 1.4.13): uma ponte invisível (`.tooltip[data-placement]::before`, `--space-2` de altura ou largura, no lado do gatilho) cobre os 8px entre o gatilho e o balão, então o ponteiro passa de um ao outro e o fechamento continua imediato. O fechamento espera uma tarefa (`setTimeout` de 0 ms), porque o `pointerleave` do gatilho chega antes do `pointerenter` do tooltip; sem isso o tooltip sumiria entre os dois eventos.
- Esc: captura em `document` enquanto o tooltip está aberto, com `preventDefault` (a mesma técnica do `popover.js`), então o `overlay.js` vê a tecla como já tratada: o primeiro Esc fecha só o tooltip, sem mover o foco, e o segundo fecha o Modal ou o Bottom Sheet. Depois do Esc o tooltip só volta quando hover e foco tiverem saído do gatilho.
- Toque: um toque não mostra nada. Dois filtros juntos: os eventos de ponteiro só contam para `mouse` e `pen`, e o foco que o toque dá ao botão é ignorado porque não casa com `:focus-visible` (onde `:focus-visible` não pode ser consultado, o foco só conta se a última entrada não foi um toque).
- Esconder: o atributo `hidden` (`display: none`), então o tooltip sai do fluxo e da árvore de acessibilidade enquanto escondido. O gatilho mantém `aria-describedby`. Que um elemento escondido apontado por `aria-describedby` ainda dê a descrição, e que o texto não seja lido duas vezes, não foi testado: lacuna `tooltip-screen-reader`, não afirmo que funciona.
- Seta que acompanha o gatilho: `js/position.js` calcula, quando o balão é deslocado, o deslocamento da seta a partir do centro do balão até o centro do gatilho e o põe na propriedade `--tooltip-arrow-offset`; o CSS aplica `translateX` (Top e Bottom) ou `translateY` (Left e Right). Limite: metade do balão menos o raio do balão menos metade da seta, para a seta não encostar nos cantos arredondados; fora desse limite a seta para no limite e o tooltip ganha `data-arrow-clamped="true"`. A troca das classes `tooltip--*` na inversão continua.
- Docs: o Tooltip ganhou exemplo ao vivo com gatilhos de verdade (as quatro posições), seção Behavior (tempo, Esc, hoverable, toque, sem informação essencial), os especimes sempre visíveis (`data-anchor`) dentro de Positioning e a demo de inversão com gatilho real. O gerador ganhou as seções `behavior` e o campo `specimens`.
- Regra dos diálogos (opção C3, decisão de Renan em 25/11/2026): uma frase em "When not to use" de Popover, Menu, Modal e Bottom Sheet e a regra no `DESIGN.md`: Popover e Menu não são suportados dentro de Modal ou Bottom Sheet, porque estes têm `overflow: hidden` e o painel é cortado. A lacuna `position-clipped-in-dialog` passa a "accepted", com o gatilho para reabrir: o primeiro caso real de Menu, Popover, combobox ou date picker dentro de um diálogo; a estratégia `fixed` no `js/position.js` é a opção conhecida. Sem portal.
- Lacunas novas: `tooltip-toggletip` (toque e conteúdo interativo, componente futuro), `tooltip-screen-reader` (não testado), `tooltip-delay-values`, `tooltip-clipped-in-dialog` (medida, abaixo). Fechadas: `tooltip-arrow-shift` e `tooltip-hover-focus-behavior` (só para o que foi testado: as três condições do 1.4.13 com mouse e teclado; ficam abertos toque, leitor de tela, Firefox e WebKit).

**Alterado**
- `css/components/tooltip.css`: `.tooltip[data-placement]` (e `[data-anchor]`) é absoluto e com a largura do texto; `.tooltip[hidden]` com `display: none`; ponte invisível; seta com `transform` pela propriedade `--tooltip-arrow-offset`. O cabeçalho do arquivo descreve o comportamento.
- `docs/docs.css`: `.docs-edge-demo` passou de `--z-sticky` (10) para `--z-tooltip` (400). Os especimes de Tooltip, sempre visíveis, ficam na camada 400 e cobriam o gatilho da demo de inversão em algumas posições de rolagem; achado no teste.
- A demo de inversão do Tooltip virou um gatilho real (passe o mouse ou foque).

**Medido (Chromium, Light, 1280 e 390 de largura)**
- Tempo: com o mouse o tooltip não estava visível 240 ms depois do hover e estava visível aos 390 ms; atraso medido 305,9 ms (alvo 300). Com o teclado: não visível 200 ms depois do foco, visível aos 400 ms, atraso medido 314 ms. Fechamento: 0,3 ms entre o `pointerleave` e o `hidden`. Passagem de 150 ms nunca abre.
- Hoverable: o ponteiro foi do gatilho ao balão em 25 passos e o tooltip continuou aberto 500 ms depois; ficou aberto 2 s com o ponteiro parado no balão; saiu dos dois e fechou.
- Teclado: Shift+Tab até o gatilho abre; Esc fecha e o gatilho continua com o foco; continua fechado 500 ms depois; sair e voltar abre de novo; Tab para fora fecha.
- Esc dentro de diálogo (diálogo aberto pelo teclado, tooltip no primeiro foco): Modal (tooltip no X) e Bottom Sheet (tooltip em um Icon Button): o primeiro Esc fecha só o tooltip, o diálogo fica aberto e o foco fica; o segundo Esc fecha o diálogo e o foco volta ao gatilho.
- Toque (emulação, 390): um toque não mostra o tooltip e o botão fica com o foco (`document.activeElement` é o gatilho); um segundo toque em outro gatilho também não mostra.
- Seta: Top e Bottom com o balão deslocado 24,7 px: distância entre o centro da seta e o do gatilho 0,00 px. Left e Right com deslocamento de 2,4 px: 0,00 px. Casos com limite: Left e Right a 4px da borda (balão deslocado 6,4 px, o limite vertical é só 2,8 px porque o balão tem 33,6 px de altura, raio de 8 e seta de 12): seta 3,6 px do centro do gatilho; gatilho minúsculo (24 px) na borda: 18,0 px (Top) e 8,0 px (Left). Nesses casos o tooltip marca `data-arrow-clamped="true"`. Na vertical a seta quase não tem folga, então o alvo de 1px só vale para deslocamentos de até 2,8 px.
- Inversões e bordas (Tooltip real, hover): Top na borda de cima vira Bottom; Left na borda esquerda vira Right; Right na borda direita vira Left; Bottom na borda de baixo vira Top; Top nas bordas esquerda e direita fica Top e desloca, tudo a 16 px da borda da viewport. Resize e rolagem com o tooltip aberto (foco): 8,00 px do gatilho nos dois.
- Regressão: os 56 casos de posição da v2.19.0 passam (56 de 56, com os casos do Tooltip agora por hover) e o teclado do Menu e da reticência do Breadcrumb é idêntico ao da `main` e ao da rodada anterior.
- Tooltip dentro dos diálogos (parcela visível do balão, amostrada em grade): X do Modal: Top 40%, Bottom 100%, Left 100%, Right 18% em 1280 (em 390 Right inverte para Left, 100%, e Top fica em 40%). Icon Button no corpo do Modal: Top 91%, Bottom 91%, Left 9%, Right 100% em 1280 (em 390 tudo 100%, Left inverte para Right). Icon Button no corpo do Bottom Sheet: 100% nas quatro posições nas duas larguras (Left inverte para Right). Nada de layout ou `overflow` foi mudado; opções: escolher a posição por caso (Bottom para o X do Modal), a estratégia `fixed` ou um portal.

**Não verificado**
- Firefox, WebKit, toque real, leitor de tela e tema Dark (só Chromium e Light).
- O texto do Figma Core da regra do Tooltip ainda será publicado por Renan; a regra aqui segue o resumo do pedido, não o texto publicado.

---

## v2.19.0 · 25 de novembro de 2026 · Posicionador compartilhado para Menu, Popover, painel do Breadcrumb e Tooltip (MINOR)

**Versão escolhida: MINOR (2.18.0 para 2.19.0).** Cláusula citada da seção 3 do `GOVERNANCE.md` (v1.7): a seção "MINOR (v1.X.0)", cujo subtítulo é "adição funcional" e, por analogia, o item "Expansão de escala (mais tamanhos, mais variantes)". Nenhum dos quatro itens do MINOR cobre literalmente a mudança (não há componente novo, família de tokens nem cor nova). PATCH foi descartado porque o item "Correção de bug" só cobriria a inversão do Popover; a API nova por atributo (`data-placement`, `data-align`), o módulo novo `js/position.js` e o modo posicionado opt-in do Menu são adição funcional, não refinamento. Se Renan ler a seção de outro modo, a alternativa é PATCH.

**Adicionado**
- `js/position.js`: um posicionador para os quatro componentes. API por atributo, com os nomes do Tooltip no Figma: `data-placement="top|bottom|left|right"` e `data-align="start|center|end"`. Padrão de Popover, Menu e painel do Breadcrumb: `bottom` mais `start`; o Tooltip: `top` centralizado. Distância `--space-2` e margem da viewport `--space-4`, lidas dos tokens (nada de 8 fixo). Colisão: inverte quando o lado preferido não cabe e o oposto cabe; se nenhum cabe, fica no lado com mais espaço; no eixo cruzado inverte o alinhamento (start para end) quando resolve e, senão, desloca para dentro. Recalcula ao abrir, no resize e na rolagem de qualquer ancestral (listener em captura) enquanto aberto; os listeners saem ao fechar. Não move o foco, não anima, não usa camada superior nem ancoragem nativa, e a escala `--z-*` não mudou.
- Menu: posicionamento opt-in por `data-placement` (`.menu[data-placement]`: absoluto, `width: max-content`, máximo da viewport menos `--space-4` dos dois lados). Sem o atributo o painel segue no fluxo, exatamente como antes (a demo no fluxo e o exemplo estático não mudaram).
- Tooltip: `.tooltip[data-anchor]` (absoluto, largura do texto) posicionado contra o gatilho nas demos dos docs, nas quatro posições, com inversão; a classe `tooltip--*` troca junto, então a seta continua apontando para o gatilho. Posicionado, gatilho não codificado: `tooltip-hover-focus-behavior` segue aberta (o comportamento do Tooltip vira lote próprio).
- Docs: seção "Positioning" em Menu, Popover, Breadcrumb e Tooltip (o gerador ganhou a seção `positioning` e o campo `edgeDemo`), demos de inversão (um gatilho fixo no canto inferior direito da viewport, classe `.docs-edge-demo` em `docs/docs.css`, fora das marcas de demo), demo do Menu posicionado e as quatro posições do Tooltip. Regra de Posicionamento no `DESIGN.md`.
- Lacunas: `menu-positioning` fechada (com a nota do opt-in), `menu-typeahead` (separada da anterior), `menu-viewport-width`, `popover-placement` fechada, `tooltip-positioning` fechada para as demos, `tooltip-arrow-shift`, `position-scroll-clipping`, `position-native-anchor-future`, `position-toast-layering`, `position-clipped-in-dialog` (medida), `modal-floating-panels` e `bottom-sheet-floating-panels`. Não criei lacuna nova para o Breadcrumb: ele não tinha uma de "sem inversão".

**Alterado**
- `js/popover.js`: deixou de medir sozinho (`OFFSET = 8` fixo, só inversão vertical e alinhamento ao fim, só ao abrir) e usa o posicionador. Sem `position.js` vale o CSS padrão (abaixo, início, 8px).
- `css/components/popover.css`: as classes `.popover--above` e `.popover--end` saíram (nada as adiciona mais). Nenhuma página do site as usava.
- `css/components/breadcrumb.css`: o painel mantém posição em CSS e os 238px; ganhou o seletor com `[data-placement]` para não perder a largura para o `.menu[data-placement]`. A marcação do docs ganhou `data-placement="bottom"` no painel.
- Docs de Menu, Popover, Breadcrumb e Tooltip carregam `position.js` antes dos scripts do componente.

**Medido (Chromium, Light, 390 e 1280 de largura; 56 verificações, 56 passaram)**
- Posição padrão: Popover, Menu posicionado e painel do Breadcrumb a 8,00px abaixo do gatilho e com a borda esquerda igual à do gatilho (diferença 0).
- Rolagem de 60px com o painel aberto: o painel acompanha, distância 8,00 e gatilho deslocado 60.
- Inversão por rolagem com o painel aberto (gatilho a 24px do fim da viewport): os três passam a `top`, a 8,00px acima do gatilho; ao voltar ao topo voltam para `bottom`.
- Gatilho no canto inferior direito: Popover vira para cima, alinha ao fim (borda direita igual à do gatilho) e fica a pelo menos 16px da borda; Menu vira para cima e, como cabe alinhado ao início, não alinha ao fim (largura do conteúdo 94px contra 102px do gatilho); Tooltip passa de `bottom` para `top`, a classe troca e o balão é deslocado para dentro.
- Borda esquerda (gatilho a 4px): Popover e Menu ficam a 16px da borda.
- Resize com o painel aberto (1280 para 390 e 390 para 1280): o painel continua a 8px do gatilho e dentro da viewport.
- Tooltip, quatro posições: a 8,0px do gatilho e centralizado (tolerância 1,2px), com a classe certa; inversões medidas: `top` na borda de cima vira `bottom`, `left` na borda esquerda vira `right`, `right` na borda direita vira `left`, `bottom` na borda de baixo vira `top`, todos dentro da margem de 16px.
- Primeira execução dos testes: 6 reprovações, todas de montagem do teste (a página não rolava o bastante para levar o gatilho ao fim da viewport). Depois de corrigir a montagem, a inversão por rolagem foi medida e passou; o código não mudou entre as duas execuções.
- Teclado (Enter, ArrowDown e ArrowUp no gatilho, setas, Home, End, Esc com retorno do foco, Tab, Space, clique fora), Menu no fluxo e reticência do Breadcrumb: saída idêntica à da `main`. O Menu posicionado se comporta como o do fluxo; só mudam o rótulo do gatilho e o próximo foco do Tab, que segue a ordem do DOM.
- Painéis dentro do Modal e do Bottom Sheet (corpo com `overflow` e diálogo com `overflow: hidden`): Popover com 0 de 63 pontos amostrados visíveis nos dois, em 390 e 1280; Menu com 34 de 63 (54%) no Modal e 43 de 63 (68%) no Bottom Sheet. Sem portal; registrado como `position-clipped-in-dialog`.
- Suíte de estados abertos com `--control` contra a `main` (duas rodadas, 32 casos cada): Popover REAL em 1280, 375 e 768 (tamanho da página 2554 contra 2869, 4183 contra 4500, 2729 contra 3002): é o componente tocado, a página ganhou a seção Positioning e a demo de inversão. Rodada 1: 7 REAL e 3 INCONCLUSIVE; rodada 2 (repetição do par): 6 REAL e 1 INCONCLUSIVE. Em componente não tocado: `modal-destructive-1280-light` deu REAL de 583 px na rodada 1 e igual (0 px) na rodada 2; `bottom-sheet-390-light` deu REAL de 354 px na rodada 1 e igual na 2; `bottom-sheet-375-light` deu 0 px na rodada 1 e REAL de 377 px na rodada 2. As páginas `modal.html` e `bottom-sheet.html` e os CSS e JS do Modal e do Bottom Sheet são idênticos aos da `main`. Na rodada 1 o próprio controle (`main` contra `main`) mostrou 377 px em `bottom-sheet-375-light` (o mesmo número) e 752 px em `modal-1280-dark`. Concluo que é ruído, mas é inferência apoiada nisso, não prova.

**Não verificado**
- Firefox e WebKit (só Chromium); aparelho de toque; leitor de tela.
- Tema Dark nos testes de posição (a posição não depende de cor; só o Light foi medido).

---

## v2.18.0 · 25 de novembro de 2026 · Bottom Sheet, regra de uso do Toast sobre overlays e faxina dos docs (MINOR)

**Versão escolhida: MINOR (2.17.2 para 2.18.0).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), MINOR cobre "Novo componente". O Figma Core ganhou o componente `Bottom Sheet` (`2602:134`, exemplo `2602:175`); o inventário passa de 205 para 206 variantes, 206 de 206 com CSS. Os três testes da seção 9 estão registrados lá (D-55: componente separado do Modal, escopo mínimo, gesto entregue agora).

**Adicionado**
- `css/components/bottom-sheet.css`: `.bottom-sheet` ancorado na borda inferior, largura da tela, padding 8 24 24, gap 20, borda de 1px em cima e nas laterais (sem borda embaixo), raio `--radius-lg` só nos cantos de cima, `--shadow-lg`, camada `--z-modal` sobre o scrim do Modal. Grabber de 32 por 4 (`--color-border-input`, decorativo, `aria-hidden`), título em H2, corpo em `body-sm`, rodapé em coluna com dois botões Medium de largura total, o principal em cima. Sem X e sem movimento de abertura (o Figma não define). O corpo rola e o resto fica fixo em tela baixa. O padding inferior soma `env(safe-area-inset-bottom)`.
- `js/bottom-sheet.js`: abre por `data-bottom-sheet-open`, fecha por `data-bottom-sheet-close`, cria o scrim (o `.modal-scrim` do Modal), move o diálogo para o fim do `<body>` e usa o `js/overlay.js` (página inerte, rolagem travada, foco preso, Esc, retorno do foco). Clique no scrim não fecha. Foco inicial no primeiro focável ou no elemento com `data-bottom-sheet-initial-focus` (usado no Cancelar da confirmação destrutiva).
- Deslizar para baixo: eventos de ponteiro com `setPointerCapture`, arrasto só pelo grabber e pelo título (`touch-action: none` só ali), nunca acima do repouso; fecha além de 30% da altura, ou com velocidade acima de 0,5 px/ms e ao menos 24px de curso; `pointercancel` volta ao repouso; fecha pelo mesmo caminho do botão e do Esc. É reforço do Cancelar, nunca o único caminho.
- Página `docs/components/bottom-sheet.html` (grupo "Overlays and data", depois do Modal, demos em inglês) e entradas em `components-content.json`, `components-map.json`, `components-code-notes.json` e `figma-components-inventory.json`.
- Lacunas documentadas: `bottom-sheet-non-dismissible`, `bottom-sheet-detents`, `bottom-sheet-action-list` (evoluções futuras, fora do escopo mínimo), `bottom-sheet-wide-screens`, `bottom-sheet-title-size`, `bottom-sheet-dark-edge-contrast`, `bottom-sheet-border-contrast` e `bottom-sheet-safe-area`.
- Suíte de estados abertos: casos `bottom-sheet` e `bottom-sheet-destructive` em 375 e 390, Light e Dark (8 PNGs, 32 no total). Checkout sem a página pula os casos.
- `docs:check`: verificação 14, id duplicado na mesma página dos docs. Provada: falhou na `docs/tokens.html` antiga (`id="header-height"` duas vezes) e passa depois da correção.
- Regra de uso do Toast sobre Modal ou Bottom Sheet (docs do Toast e `DESIGN.md`): é só informativo, o Tab não chega nele (a página fica inerte), a ação essencial fica dentro do diálogo. Lacuna `toast-over-overlay-screen-reader` (se o leitor de tela anuncia um Toast sobre um overlay não foi testado).
- Divergência aceita em `accepted-divergences.json` (escopo `rule`): borda do Alert e do Toast a 1,29:1 em Light e 1,28:1 em Dark (D-42, D-54), porque o tipo também vem do ícone e do texto e os componentes não são interativos; ler a 1.4.11 como aplicável a essa borda é inferência (D-39). Decisão de Renan, 25/11/2026. Nenhuma cor mudou.

**Alterado**
- Docs do Modal: frase em "When not to use" apontando o Bottom Sheet para tela estreita e de toque. Nenhuma mudança no CSS do Modal.

**Corrigido**
- `css/components/toast.css`: o comentário do cabeçalho dizia "Type Default|Success|Warning|Error|Info"; o Figma removeu o Default na v2.11.0. Agora "Type Success|Warning|Error|Info". O mesmo valor padrão velho (`Default`) no dado do Toast nos docs passou a `Info`. O `DESIGN-IMPLEMENTATION.md` não tinha o texto velho.
- `docs/tokens.html`: `id="header-height"` aparecia na seção e na linha do token `--header-height`. O gerador (`scripts/build-tokens-doc.mjs`) agora dá `header-height-section` à seção quando o id coincide com o de um token; a âncora do token continua `#header-height`.

**Medido (Light e Dark)**
- Título 19,42 e 17,06; corpo 10,76 e 8,37; grabber contra o painel 3,12 e 3,19; borda contra o painel 1,29 e 1,28; painel contra o scrim 3,64 e 1,16; borda contra o scrim 2,82 e 1,49. Em Dark o painel e a borda contra o scrim ficam abaixo de 3:1 (mesma família do Modal, D-43); registrado como lacuna, sem mudar cor.

**Divergência que precisa da decisão de Renan**
- Título: o specimen do Figma mostra 22px (valor Desktop de `size/h2`, sem modo de variável no frame); o CSS usa `--fs-h2`, que em 390 de largura vale 18px (Mobile). Registrado como `bottom-sheet-title-size`. Não escolhi.

**Verificação**
- `css:build`, `docs:tokens`, `docs:components`, `docs:review` e `docs:check` passam.
- Estilos computados de 6 páginas vivas em 3 larguras e 2 temas contra a `main`: 36 casos, 17.084 estados de elemento, 0 diferenças.
- Teclado do Modal e do Lightbox (24 checagens) idêntico na `main` e no branch.
- Suíte de estados abertos com `--control` contra a `main`: piso de ruído 0 px em todos os casos; Lightbox e Popover iguais; Modal igual em 375 e 8 casos do Modal (768 e 1280, Light e Dark, comum e destrutivo) com 4.297 a 4.576 px de diferença, todos na área de texto da página atrás do scrim, causada pela frase nova em "When not to use" do Modal (conferido olhando as duas imagens: o painel é idêntico). Os 8 casos novos do Bottom Sheet não têm baseline.

---

## v2.17.2 · 25 de novembro de 2026 · Suíte de estados abertos: ruído medido, flags preventivos, ambiente impresso e modo `--control` (PATCH)

**Versão escolhida: PATCH (2.17.1 para 2.17.2).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), PATCH cobre "Correção de bug" e "Melhoria de documentação sem mudança técnica": a mudança é só na ferramenta de verificação (`scripts/`), sem componente, token, valor nem regra do design system. O precedente é a v2.8.1, que também foi PATCH para mudanças só em `docs/` e `scripts/`. Se o Renan preferir que ferramenta de teste não ganhe versão, esta entrada vira nota sem número e as strings de versão voltam para 2.17.1 (só comentários de cabeçalho e de rodapé mudaram).

**Alterado**
- `scripts/snapshot-open-states.mjs` passa a abrir o navegador com `--font-render-hinting=none` e `--disable-gpu`. **São preventivos, não uma correção demonstrada.** O ruído do Prompt 32 (5 de 24 casos diferentes em `main` contra `main`, de 211 a 801 px) foi reproduzido e medido (janela de 15:41 a 16:30 de 25/11/2026, 43 casos ruidosos em 50 capturas, depois uma fração disso). A causa dessa janela **não foi identificada**. Descartados: animações, fontes, paralelismo, carga de CPU, escala do dispositivo, esperas, GPU sozinha, Chromium embutido. Com os dois flags, 5 pares seguidos de `main` contra `main` deram 0 px, mas ainda houve ruído raro depois (776 px em `modal-1280-light` e 2 px de 1 nível em `lightbox-375-light`, 3 ocorrências em 24 capturas com os dois flags). Os números e a lista completa estão em `scripts/README.md`.
- Cada captura imprime e salva (`fingerprint.txt`) um bloco com navegador, Playwright, flags, SO, CPU e carga, memória, escala, GPU e Node. `--compare` avisa quando os dois conjuntos têm navegador ou flags diferentes.
- Novo modo `--control --baseline <checkout> [--root <checkout>]`: captura a base duas vezes e o candidato uma, imprime o piso de ruído e marca como `INCONCLUSIVE` (nunca `REAL`) o caso que já variava na base. O ruído passa a ser detectado, não silencioso.
- A captura agora falha com código 1 e mensagem se o navegador morrer ou se faltarem PNGs (antes um processo morto no meio deixava um conjunto incompleto sem erro claro).
- `scripts/README.md`: o que se sabe do ruído, o que foi descartado, o que os flags são, o que "máquina parada" significa agora (não garante nada) e o limite de 500 px (que ficou como estava; a evidência mostra ruído de até 801 px em Light, então a regra "qualquer diferença em Light é REAL" pode dar falso positivo; decisão do Renan).

**Verificação**
- `ebd8d35` contra `33493c9` (D4 do Prompt 32): 5 execuções do par. Em 3 deu 0 px nos 24 casos (a ordem foi trocada em uma); em 2 apareceu a mesma variante de 2 px (1 nível) em `lightbox-375-light`, que não se repetiu depois e que também apareceu uma vez numa captura só da base. As 14 regras do Prompt 32 não explicam diferença nenhuma nessas páginas.

---

## v2.17.1 · 25 de novembro de 2026 · Line height e letter-spacing alinhados pela triagem (PATCH)

**Versão escolhida: PATCH (2.17.0 para 2.17.1).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), PATCH cobre "Ajuste de valor": são valores de `line-height` e `letter-spacing` de componentes que já existem, sem componente novo, sem token novo e sem mudança de regra. A decisão é a D-52 (triagem do Prompt 31). O Figma não mudou: nenhum estilo de texto novo.

**Alterado**
- Body de 16px alinhado ao Figma, `--lh-175` (175%): `.case-card__lead` (só o elemento que a regra governa; `.case-card--glass .case-card__lead` fica como está), `.case-section__body ul li` e `.footer__lede`.
- Densidade compacta, `--lh-140`: `.case-section__results-legend` (1.5), `.experience-item__company` (`--lh-130`), `.experience-item__highlight` (1.45) e `.team-card__name` (1.35).
- Densidade arejada, `--lh-170`: `.persona__section li`, `.persona__goal-card` e `.persona__quote p` (1.65) e `.skill-card--metric .metric-desc` (1.8).
- Os dois `ul` com `line-height: 2` do `design-system.html` (inline, linhas 1486 e 1608) passam para `var(--lh-160)`, o valor do Figma, dentro do mesmo estilo inline.
- `letter-spacing` de `.case-card__action` (0.02em) e `.case-card__meta` (0.01em) passa para `--ls-normal` (0).

**Registrado (sem mudança de valor)**
- `docs/data/accepted-divergences.json` ganha entradas com `scope: "rule"`, uma por padrão e com a lista de regras: texto compacto de interface em 140%, o botão do tema dos docs em 140%, texto arejado em 170%, texto pequeno de 11px com tracking positivo (`.experience-item__dates`, `.footer__copy` e os logos do showcase) e as quatro regras que esperam o auth gate (status "pending": `.auth-gate__subtitle`, `.auth-gate__error`, `.auth-gate__input` e `.experience-item__logo-mono`). As 11 entradas estruturais da v2.17.0 continuam válidas. A página de tokens mostra as novas na tabela de divergências aceitas.
- `DESIGN.md`: subseção "Densidades documentadas de line height e tracking pequeno" na seção de tokens de tipografia, com o motivo de o Figma não ganhar estilos novos e quando rever.

---

## v2.17.0 · 24 de novembro de 2026 · Tokens de peso, line height e letter-spacing (MINOR)

**Versão escolhida: MINOR (2.16.0 para 2.17.0).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), MINOR cobre "Nova família de tokens (motion, theme, etc.)": entram três famílias, `--fw-*`, `--lh-*` e `--ls-*`. Nenhum valor muda (os tokens têm os valores que já estavam escritos como literais), então não se aplica PATCH como "Ajuste de valor". Nenhum componente novo. O `figma-tokens.json` não foi editado.

**Adicionado**
- `css/tokens.css`, ao lado dos `--fs-*`: peso `--fw-regular` 400, `--fw-medium` 500, `--fw-semibold` 600, `--fw-bold` 700; line height nomeado pelo valor, `--lh-110` 1.1, `--lh-120` 1.2, `--lh-130` 1.3, `--lh-140` 1.4, `--lh-160` 1.6, `--lh-170` 1.7, `--lh-175` 1.75; letter-spacing em escada semântica, `--ls-tighter` -0.02em, `--ls-tight` -0.01em, `--ls-normal` 0, `--ls-widest` 0.12em. Sem variantes dark (os valores não mudam com o tema). Nomes e valores decididos em D-48 e D-49.
- `docs/data/figma-text-styles.json`: retrato dos 30 estilos de texto do Figma Foundation lidos em 24/11/2026 (família, pesos, line height e letter-spacing em porcentagem), mais o mapa de cada token para a porcentagem do Figma. É atualizado pelo Claude, não à mão.
- Página de tokens dos docs: as três famílias aparecem no grupo Typography. Para line height e letter-spacing a coluna Figma mostra a porcentagem lida nos estilos de texto (por exemplo 160%) e a comparação converte as unidades antes de decidir (porcentagem para razão no line height, porcentagem para `em` no letter-spacing). Para peso, a comparação mapeia o nome do estilo para o número (Regular para 400) e entra em ação quando o `figma-tokens.json` for atualizado com o code syntax das variáveis `weight/*`; até lá os pesos aparecem como "CSS only".
- `accepted-divergences.json`: 11 entradas estruturais (as sete `--lh-*` e as quatro `--ls-*`), motivo: não há variável no Figma porque o Figma lê uma variável numérica ligada a essas propriedades como pixels (D-49), decisão do Renan em 24/11/2026. Os pesos ficam fora da lista, porque são variáveis de verdade.
- `docs:check`, verificação 13: falha se um token da tabela faltar em `tokens.css`, se o valor for diferente do retrato dos estilos de texto, se um estilo tiver line height ou letter-spacing sem token, ou se um `var(--fw-*)`, `var(--lh-*)` ou `var(--ls-*)` usado no CSS ou nos estilos das páginas não resolver para um token definido. Não há verificação que proíba literais.
- `DESIGN.md`: seção de tokens de peso, line height e letter-spacing (tabelas, regra de conversão, raciocínio dos nomes e a lacuna conhecida). `DESIGN-IMPLEMENTATION.md`: parágrafo de changelog e o bloco de tokens de tipografia.

**Alterado**
- 230 literais de `font-weight`, `line-height` e `letter-spacing` que batiam exatamente com um token passaram a usar o token, em 48 arquivos: `css/reset.css` (incluindo as definições Label e caixa de frase da v2.16.0), componentes, site, `docs/docs.css` e os blocos de estilo e atributos `style` do `design-system.html`. Resultado medido: nenhuma diferença nos estilos computados (17.084 estados de elementos nas seis páginas do site, três larguras, dois temas, com `::before` e `::after`). Os literais que não batem com nenhum token (por exemplo 1.65, 1.5, 1.8, 0.08em) e os valores `inherit`, `normal` e `1` ficaram como estão; os que divergem do estilo do Figma foram listados como divergências candidatas no relatório, sem mudança.
- As tabelas "Variants and tokens" das páginas de componentes passam a listar os tokens `--fw-*` e `--lh-*` que as regras agora usam (15 páginas mudaram, só nessas células).

**Pendente fora do repositório**
- O Figma ganhou, do lado dele, o code syntax nas quatro variáveis de peso e a descrição de cada um dos 30 estilos com o line height, o letter-spacing e o nome planejado do token. O Renan precisa publicar o Foundation. Depois disso, o `figma-tokens.json` precisa ser atualizado (pelo Claude) para a comparação de peso passar a valer. A limitação de line height e letter-spacing está documentada no `DESIGN.md`.

---

## v2.16.0 · 24 de novembro de 2026 · Caixa alta híbrida (D-46), regra aplicada pelo `docs:check` e suíte de estados abertos em `scripts/` (MINOR)

**Versão escolhida: MINOR (2.15.0 para 2.16.0).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), MINOR cobre "Expansão de escala (mais tamanhos, mais variantes)": entra um estilo de texto novo no código (`.text-body-xs-semibold`, o `Body/SemiBold/body-xs semibold` do Figma) e no DESIGN.md (`body-xs-semibold`). Não é óbvio: a seção 3 também lista em PATCH "Adição de exemplo ou regra ao prosa do DESIGN.md" e "Ajuste de valor" (a troca de caixa alta por caixa de frase e o line height de 140% nos rótulos são ajustes de valor). Escolhi MINOR por causa do estilo novo e da regra aplicada por verificação; o Renan decide. Não entra componente novo e não entra token novo: não existem tokens de peso, line height ou tracking, então 400, 600, 1.4, 1.6 e 0.12em ficam escritos uma vez em `css/reset.css`. O `figma-tokens.json` não foi tocado.

**Alterado**
- `css/reset.css`: duas definições de rótulo. Label (`Label/label-caps`: 11px `--fs-label`, 400, line height 140%, 0.12em, uppercase) e caixa de frase (`Body/SemiBold/body-xs semibold`: 11px `--fs-body-xs`, 600, line height 160%, sem tracking). Valores lidos no Foundation do Figma (a descrição do `Label/label-caps` já traz a regra de três palavras). Cada definição é um grupo de seletores mais uma classe utilitária (`.text-label`, `.text-body-xs-semibold`); as regras dos componentes e do site só guardam layout e cor. `text-transform: uppercase` aparece só ali.
- Resultado das 22 regras. Label (14): `.case-card__eyebrow`, `.case-section__number`, `.cs-figure--slot::after`, `.persona__meta dt`, `.persona__quotes-label`, `.case-hero__overline`, `.case-hero__meta dt`, `.case-phase-break__label`, `.team-section__title`, `.hero__overline`, `.section__overline`, `.docs-token__meta`, `.docs-value__tag` e `.docs-ds-nav__label` (as três de docs agora recebem a classe `.text-label` no HTML gerado pelos scripts). Caixa de frase (6 mais os itens do design-system): `.logo-strip__label`, `.persona__section-title`, `.case-callout__attribution`, `.docs-demo__label`, os títulos de seção dos docs (antes `.text-label`) e `.ds-sub`, mais a linha de status do type sample ("Raízen · Case studies · B2B2C"). Sem caixa alta (3): `.header__status-badge`, `.case-toc__label` e `.about-block__label` perderam `text-transform` e tracking; nenhum HTML foi removido.
- Desvio do mapa do pedido: `.case-phase-break__label` ficou em Label. As strings renderizadas são "Phase 1: Discovery", "Phase 2: Execution", "Phase 3: Execution" e "Fase 02" com "Descoberta" separados por um travessão, todas com três palavras (travessão e dois-pontos não contam como palavra). `.persona__section-title` ficou em caixa de frase porque "Pain points & frustrations" tem quatro palavras contando o "&".
- `design-system.html`: `.ds-nav-group__label` (0.1em) passa a 0.12em com a classe `.text-label`; `.ds-sub` passa de 13px, 600, uppercase para 11px, 600, caixa de frase; a linha do type sample do Label mostra "Case studies" e entra uma linha para o estilo de caixa de frase; os textos explicativos foram ajustados.
- Line height. Os rótulos em Label passam do line height herdado (160% a 175%) para 140% do Figma: a caixa de cada rótulo vai de 19,25px para 15,4px (menos 3,85px), então o conteúdo abaixo sobe esse tanto. Isso foge do "mesmo tamanho dentro de 1px" que o pedido esperava a partir do trial; segui o Figma. Medido no navegador, as únicas mudanças de tamanho nas seis páginas do site são os próprios rótulos (cada um 19,25 para 15,4; `.persona__section-title` 19,25 para 17,6) e o conteúdo que sobe junto.
- `scripts/check-docs.mjs`, verificação 12: falha com `text-transform: uppercase` fora do Label de `css/reset.css` (CSS de `css/` e `docs/`, blocos `<style>` e atributos `style` das páginas do site e dos docs; `css/hope.css` e `css/output.css` são gerados e não entram) e falha com mais de três palavras em elemento com o estilo Label no HTML estático (os seletores vêm da própria regra do `css/reset.css`; hoje 1098 textos conferidos). Texto inserido por JavaScript ou por `content` do CSS não é visto; a regra está no DESIGN.md. Testado com uma violação de cada tipo.
- `design-organization/PATTERNS.md`: a linha do anti-padrão de legenda deixa de citar o `label-caps` como estilo da legenda (legendas passam de três palavras, usam a caixa de frase). Nenhuma outra linha mudou.
- `scripts/snapshot-open-states.mjs` (`npm run snapshots:open`, `scripts/README.md`, `.snapshots/` no `.gitignore`): a suíte de estados abertos (4 casos, 3 larguras, 2 temas), com modo `--compare`. Usa o Playwright que já é devDependency; não entra no `docs:check`. Ruído medido: 5 execuções do mesmo commit (10 pares, 24 casos) deram 0 px em todos os casos numa máquina parada; nas execuções do Prompt 28, com outros processos rodando, houve 134 e 309 px, só no Dark. As diferenças reais da 2.14.0 (textos traduzidos) vão de 2.323 px (Lightbox 768, Light) a 8.891 px; no Dark o menor é 2.526 px. Limite proposto: 500 px (acima do ruído máximo visto, 309, e 4,6 vezes abaixo da menor diferença real); qualquer diferença num caso Light, qualquer diferença de tamanho e qualquer diferença acima de 500 px é REAL. Limite da regra: uma mudança com menos de 500 px, só no Dark, não é vista; numa máquina parada use `--threshold 0`.

**Corrigido**
- Nenhuma entrada anterior foi reescrita. O README de `scripts/` é novo.

---

## v2.15.0 · 24 de novembro de 2026 · Breadcrumb com Ellipsis, borda do Tag no token do campo e demos dos docs em inglês (MINOR)

**Versão escolhida: MINOR (2.14.0 para 2.15.0).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), MINOR cobre "Expansão de escala (mais tamanhos, mais variantes)". O set `Breadcrumb item` do Figma Core passou de 4 para 7 variantes (`Type=Ellipsis`, `Ellipsis Hover` e `Ellipsis Focus`) e o inventário passa de 202 para 205 variantes com CSS (a contagem de 205 foi conferida no Figma Core). O ajuste da borda do Tag é "Ajuste de valor" (PATCH) e entra no mesmo release; vale a classificação mais alta. Não entra componente novo e não entra token novo. A 2.14.0 segue como MINOR em `main`.

**Alterado**
- `css/components/tag.css`: a borda do Tag passa de `--color-border` (`Border/Default/Default`) para `--color-border-input` (`Border/Utilities/Input`) em Default, Hover e Focus (D-45), porque o Tag é interativo. O Disabled mantém `--color-border-disabled-default`. A fonte é o Figma Core, set `Tag` (`2413:839`): os traços de Default, Hover e Focus estão ligados a `Border/Utilities/Input` e o de Disabled a `Border/Disabled/Default`, todos com `strokesIncludedInLayout` verdadeiro. Contraste medido no navegador: 3,12 (Light) e 3,19 (Dark) contra a página, que é também a superfície da demo; contra o preenchimento do Tag 2,91 e 2,83; contra o preenchimento do Hover 2,41 e 2,48. Antes eram 1,29 e 1,28 contra a página. A lacuna `tag-border-contrast` virou "resolved". As bordas do Alert e do Toast seguem como lacunas documentadas.
- `css/components/breadcrumb.css`: o Ellipsis. `.breadcrumb__ellipsis` é um botão de 16 por 16 com `DotsThree` de 16px: Default com `--icon-color-secondary`, Hover e Focus com `--icon-color-default`; o foco é um anel quadrado (raio 0) de 24 por 24 em volta do ícone (`--focus-ring-width`, `--focus-ring-gap`, `--color-border-focus-ring`). `.breadcrumb__collapse` posiciona o painel do Menu abaixo do botão, alinhado ao início, a 8px (`--space-2`), com a camada de `.menu` (`--z-popover`) e a largura de 238 do especímen do Menu. O separador depois do Ellipsis segue o dos outros itens. Nenhum token novo.
- Marcação do caminho recolhido: `nav aria-label="Breadcrumb"` com `ol`; o `li` do Ellipsis tem o botão com `aria-label="Show path"` (o nome proposto no pedido; não achei nome documentado que o substitua), `aria-haspopup="menu"`, `aria-expanded` e `aria-controls`; o ícone é `aria-hidden`. O painel é o Menu existente, com os níveis escondidos como `a.menu__item` com `role="menuitem"`. A página atual mantém `aria-current="page"`. O recolhimento é decidido pelo autor no HTML; não há recolhimento automático por largura (lacuna `breadcrumb-auto-collapse`, com a descrição de como seria feito).
- `js/menu.js` sem mudança: o Menu abre pelo `aria-haspopup="menu"` e `aria-controls`, Esc devolve o foco ao botão, e as setas, Home e End funcionam. Verificado no navegador: Enter abre e foca o primeiro nível, ArrowDown, Home e End movem, Esc fecha e volta ao botão, o painel fica a 8px abaixo do botão, alinhado ao início, com `z-index` 300.
- `css/components/menu.css`: uma regra nova para o item que é link (`a.menu__item:hover`), porque o `reset.css` pinta `a:hover` com a cor de hover da marca e o item mantém a sua cor. Danger e Disabled ficam de fora.
- Contraste do Ellipsis, medido no navegador, Light e Dark: Default 10,76 e 8,37; Hover e Focus 19,42 e 17,06; anel de foco 6,46 e 10,74. A página do Breadcrumb mostra o caminho expandido, o recolhido (abre ao clique) e o recolhido com o Menu aberto (exemplo estático), e ganhou as seções Estados e Teclado e ARIA.
- Inventário: `Breadcrumb item` com 7 variantes; 205 de 205 variantes com CSS (eram 202 de 202).
- Docs em inglês (D-15): as demos de Menu, Pagination, Tabs e Breadcrumb deixaram o português (rótulos, `aria-label` e ids de âncora). Os nomes dos idiomas do Menu de idioma (Português, English, Español) ficam como estão, por serem nomes de idioma no próprio idioma.

**Corrigido**
- Nota sobre a v2.13.0: a lacuna `breadcrumb-narrow-collapse` (o Figma não desenhava o controle de reticências) deixou de valer com o tipo Ellipsis. A nota sobre o Tag aceita em 24/11/2026 foi resolvida pelo D-45. As entradas anteriores não foram reescritas.

---

## v2.14.0 · 24 de novembro de 2026 · Menu item com os três estados Danger, páginas do Lote 4 sem "Code notes" e com demos em inglês (MINOR)

**Versão escolhida: MINOR (2.13.1 para 2.14.0).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), MINOR cobre "Expansão de escala (mais tamanhos, mais variantes)". O set `Menu item` do Figma Core passou de 7 para 10 variantes (`Tone=Danger` com `State=Focus`, `Selected` e `Disabled`) e o inventário passa de 199 para 202 variantes com CSS. Não entra componente novo e não entra token novo. Ressalva para o Renan: na v2.13.1 o `Lightbox close` (um set novo, 3 variantes) foi tratado como PATCH; pela mesma leitura literal da cláusula ele também seria MINOR. A v2.13.1 não foi reescrita. Se a leitura certa for PATCH, a versão vira 2.13.2 e o texto desta entrada muda só na primeira linha.

**Alterado**
- `css/components/menu.css`: os estados Danger do `Menu item`. Focus: o mesmo anel do Default (`--color-border-focus-ring`, 2px, 2px de espaço) e o texto continua em `--color-text-danger-default`. Selected: `--color-bg-alt`, SemiBold, texto `--color-text-danger-default` e check em `--icon-color-danger` (o modo Danger do `Icon/Color`). Disabled: igual ao Default Disabled (`--color-text-disabled-default`, sem opacidade), e o check de um item desabilitado usa `--icon-color-disabled`. Cada estado tem seletor próprio, então a cor do texto não depende da ordem das regras. Nenhum token novo.
- Contraste medido no navegador, Light e Dark: texto Danger no painel 5,87 e 6,88; texto Danger e check no Selected (sobre `--color-bg-alt`) 5,48 e 6,12; anel de foco contra o painel 6,46 e 10,74 (valores da v2.12.0). Disabled é igual ao Default Disabled e segue isento.
- Inventário: `Menu item` com 10 variantes, 202 de 202 com CSS. A lacuna `menu-danger-states` virou "resolved".
- Docs do Modal: o hover do X é um círculo de 28px em `--color-bg-alt` e o ícone vai para `--icon-color-default`. O Figma (descrição do componente e Info) diz o mesmo desde D-44; depende de a biblioteca Core ser republicada para chegar a quem consome por ela, mas nada nos docs depende do estado não publicado.
- Os textos das demos das seis páginas do Lote 4 (Modal, Popover, Lightbox, Avatar, Tag, Accordion) passam de português para inglês (D-15): rótulos, `aria-label` e `alt`. Nomes de pessoas ficam como estão.

**Corrigido**
- `build-components-doc.mjs`: a seção "Code notes" não é mais renderizada nas páginas (D-44; as páginas antigas nunca a mostraram, D-35). O código que a gera e os dados (`knownGaps`, `accepted-divergences.json`) ficam; basta tirar `notes` do conjunto `HIDDEN_SECTIONS` para mostrá-la de novo.
- Nota sobre a v2.12.0: a lacuna que dizia que o Menu não tinha Danger Focus, Selected e Disabled no Figma deixou de valer com o set de 10 variantes. A entrada da v2.12.0 não foi reescrita.

---

## v2.13.1 · 24 de novembro de 2026 · Lote 4 alinhado às decisões do Figma, `js/overlay.js` compartilhado e lacunas de contraste registradas (PATCH)

**Versão escolhida: PATCH (2.13.0 para 2.13.1).** Regra aplicada: seção 3 do `GOVERNANCE.md` (v1.7), PATCH cobre "Ajuste de valor" (o blur do Lightbox de 12px para 6px, a margem do Modal em tela estreita de 24px para 16px, os estados do botão de fechar) e "Correção de bug" (um Toast fora dos filhos diretos do `<body>`, por exemplo dentro de `<main>`, ficava inerte com um Modal aberto; o filtro agora entra nos filhos que o contêm), mais "Melhoria de documentação sem mudança técnica". Não entra componente novo no DESIGN.md (o `Lightbox close` do Figma é o botão de fechar que já existia no Lightbox, sem classe nova) e não entra token novo (o anel usa `--color-border-accent-default`, que já existia), então não se aplica MINOR. O refactor para `js/overlay.js` não muda comportamento. Nenhuma regra do GOVERNANCE mudou.

**Alterado**
- Lightbox: o blur do fundo passa de `blur(12px)` para `blur(6px)`. O raio do blur de fundo do Figma é o dobro do raio do CSS: Figma 12 equivale a `blur(6px)`, e o código exportado pelo próprio Figma dá `blur(6px)`. A fonte dessa equivalência são respostas no fórum do Figma sobre blur no Dev Mode, não a documentação oficial. Não existe token de blur que combine (`--blur-glass` é 24px com saturação), então o valor é literal (item em aberto). Divergência aceita registrada em `docs/data/accepted-divergences.json` (Figma 12, CSS 6px, decidido pelo Renan em 2026-11-24); o gerador de tokens passou a aceitar entradas de efeito (`scope: "effect"`).
- Lightbox, botão de fechar: alinhado ao componente `Lightbox close` do Figma (Default, Hover, Focus; sem Disabled). Vidro branco a 12% com borda de 1px a 18%; hover com 22% e 32% e X a 100%; foco com anel de 2px e 2px de espaço em `Border/Accent/Default` (`--color-border-accent-default`, Solar), 44 por 44, raio 22, contraste 9,02:1 no Light e 12,08:1 no Dark contra o scrim. O X é branco nos dois temas de propósito (o scrim é escuro nos dois) e isso é item da era do dark mode. A regra de tela estreita continua: a altura da imagem deixa 40px acima e abaixo e espaço para uma legenda de três linhas, e o botão fica dentro da janela. A lacuna "estados do botão não existem no Figma" saiu dos dados.
- Inventário do Figma ganha o `Lightbox close` (3 variantes). Totais: 199 de 199 variantes com CSS (eram 196 de 196).
- Popover: texto da página e do DESIGN-IMPLEMENTATION igual ao Info do Figma: sem seta (só o Tooltip tem), abaixo do gatilho, alinhado ao início, 8px, inverte para cima quando não cabe. O código já fazia isso; nada mudou no CSS ou no JavaScript do Popover.
- Modal: o X segue o comportamento do Icon Button Ghost (hover com `--color-bg-alt`, ícone `--icon-color-secondary`, foco de 2px com 2px; o círculo do hover tem 28 por 28, escolha do código). Em tela estreita a largura é `min(480px, 100% - 32px)` (margem de 16px, antes 24px), a altura é limitada a `100dvh` menos a margem, o corpo rola e o cabeçalho e o rodapé ficam fixos; o corpo rolável ganha `tabindex="0"` para o teclado.
- `js/overlay.js` (novo, plain script): a página inerte, a rolagem travada, o foco preso, o Esc e o retorno do foco, antes duplicados em `modal.js` e `lightbox.js`. Carregado antes dos dois (as três páginas de estudo de caso e as páginas de docs do Modal e do Lightbox foram atualizadas). O que fica inerte: cada filho do `<body>`, exceto o overlay, `.toast`, `[data-overlay-keep]`, `[data-modal-keep]` e qualquer filho que contenha um deles (o percurso entra nele): um Toast aberto com o Modal fica acima e alcançável, mesmo dentro de `<main>`. O padrão (atributo `hidden`) continua; não muda para `<dialog>` nativo.

**Corrigido (notas da v2.13.0)**
- A lacuna "o botão de fechar do Lightbox não tem Hover nem Foco no Figma" deixou de valer: o Figma tem o componente `Lightbox close`. A margem de 24px do Modal em tela estreita foi trocada pela regra aprovada. A diferença "Cancel 96" do relatório do Lote 4 era o texto: a demo usava "Cancelar" e o Figma "Cancel" (Cancel 85, Confirm 91). A entrada da v2.13.0 não foi reescrita.

**Registrado (só nos dados)**
- Lacuna `accordion-no-js`: sem JavaScript os itens ficam fechados e o conteúdo não é legível; aceito pelo Renan em 24/11/2026 (mostrar o conteúdo por padrão empurraria outros elementos para fora da vista).
- Lacunas de contraste medidas, aceitas pelo Renan em 24/11/2026, sem mudar cor, para reavaliar quando o dark mode entrar ou com uso real: painel do Modal no Dark (1,16:1 contra o scrim, borda 1,49:1; no Light 3,64 e 2,82) e as bordas do Tag, do Accordion item, do Popover e do painel do Menu a 1,29:1 no Light. O Tag é o primeiro a reavaliar (troca possível: `Border/Utilities/Input`).

---

## v2.13.0 · 24 de novembro de 2026 · Lote 4 (Sobreposições e dados): Modal, Popover, Avatar, Tag e Accordion, Lightbox alinhado ao Figma, mais correções do Lote 3 (MINOR)

**Versão escolhida: MINOR (2.12.0 para 2.13.0).** Regra aplicada: seção 3 do `GOVERNANCE.md`, MINOR cobre "novo componente entra no DESIGN.md": entram Modal, Popover, Avatar, Tag e Accordion. O `--z-overlay` volta como alias deprecado, o que mantém a mudança em MINOR (a remoção de um token é a quebra de compatibilidade da regra MAJOR; o alias dá o caminho de deprecação). O GOVERNANCE passa a v1.7 (uma regra nova na seção 3). Decisão do Renan.

**Adicionado**
- `css/components/modal.css` e `js/modal.js`: painel de 480 com borda incluída no layout (430 de conteúdo), padding 24, gap 16, raio 16, `--shadow-lg`; scrim em `--z-modal-scrim` e painel em `--z-modal`, abaixo do Toast (`--z-notification`). `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`; o foco entra, fica preso, Esc fecha e devolve o foco ao gatilho; a página atrás fica inerte e a rolagem travada. O clique no scrim não fecha. Sem animação (o Figma não define). Em telas estreitas o painel mantém 24px de margem (`--space-6`).
- `css/components/popover.css` e `js/popover.js`: painel de 280 com borda incluída, `--shadow-md`, `--z-popover`, abaixo do gatilho a 8px, alinhado ao início; vira para cima e para o fim só quando sairia da janela. Sem seta. Esc devolve o foco, o clique fora fecha sem mover o foco, não prende o foco. Sem papel para texto; `role="dialog"` sem `aria-modal` quando há conteúdo interativo.
- `css/components/avatar.css`: círculo de 32, 40 e 56 (`.avatar--small|medium|large`), iniciais como conteúdo, foto com `object-fit: cover`. Decorativo com o nome ao lado; sem o nome, `role="img"` com `aria-label`.
- `css/components/tag.css` e `js/tag.js`: botão de 28 com borda incluída (67 de largura com o rótulo "Tag" no Figma), X de 14 como pista visual, Delete ou Backspace remove e dispara `hope:tag-remove`. Sem versão não interativa: use o Badge.
- `css/components/accordion.css` e `js/accordion.js`: item com só a borda inferior (54 fechado), anel de foco de 4px em volta do item inteiro por `:has()` com o anel do botão como alternativa, chevron girado 180 graus aberto, `role="region"` e `aria-labelledby` no painel só com 6 itens ou menos, painel fechado com `hidden`. Sem animação.
- Seis páginas de docs pelo gerador genérico (Modal, Popover, Lightbox, Avatar, Tag, Accordion), com as seções novas Quando não usar, Anatomia, Estados, Teclado e ARIA e Notas de código, e o grupo "Overlays and data" no menu lateral (a Table passa para ele). Cobertura: 196 de 196 variantes com CSS (eram 180 de 196).

**Alterado**
- Tab selecionado usa o mesmo estilo de texto dos outros, `Body/Medium/body-sm medium` (as quatro variantes Selected mudaram no Figma). Sai o SemiBold de `.tab[aria-selected="true"]`; a seleção fica marcada pela linha inferior de 1,5px e pela cor do texto. A largura do rótulo é a mesma selecionado e não selecionado (medido no navegador). A comparação "Tabs, Pagination e Menu marcam o atual de jeitos diferentes" continua; o Tabs agora é "linha inferior e cor do texto".
- GOVERNANCE v1.7 (MINOR): a seção 3 ganha a cláusula das mudanças no próprio GOVERNANCE.md (regra adicionada ou removida é MINOR; alinhamento do texto a uma regra já decidida, sem mudar a regra, é PATCH). A v1.6.1 continua PATCH. Nada mais mudou no arquivo.
- Lightbox alinhado ao Figma: imagem até 960 com `--shadow-lg` (era uma sombra preta de 24 por 80 a 60%), legenda de 520, X do Phosphor de 20 a 80% no lugar do traço de 2,5px, botão de 36 com traço incluído, a imagem limitada para o botão ficar sempre dentro da janela, foco no botão de fechar ao abrir (antes o foco ficava na imagem, porque o botão estava com `visibility: hidden`), foco preso, página inerte, `<img data-lightbox>` além de `.case-section img`. Alteração visível nas três páginas de estudo de caso ao abrir uma imagem.
- Escala de z-index: a tabela da seção 8 ganha Modal, Popover e Lightbox.

**Descontinuado**
- `--z-overlay`: alias de `--z-sticky` (`--z-overlay: var(--z-sticky)`), deprecado. Nada no repositório o usa. O próximo MAJOR pode removê-lo.

**Corrigido**
- Correção da nota da v2.12.0: ela diz que `--z-overlay` foi removido. Ele **não** foi removido em definitivo: volta como alias deprecado (acima), e a observação da v2.12.0 sobre MAJOR fica resolvida por essa decisão. A entrada da v2.12.0 não foi reescrita.
- Caminhos dos ícones do Phosphor (CaretLeft, CaretRight, CaretDown, DotsThree, X, Check) conferidos contra `@phosphor-icons/core` 2.1.1 (peso Regular) e contra a geometria da biblioteca Phosphor do Figma (`u1vCsV29DxickSmAYiLquZ`): iguais, com diferença de no máximo 0,001 na caixa delimitadora em grade de 32. Nenhum caminho foi trocado por diferença visual; o DotsThree foi trocado pelo texto oficial (mesmos três círculos, renderização idêntica pixel a pixel).
- Lacunas de contraste: entram a borda do Tag (1,29 e 1,28), a borda do Accordion, o painel do Modal no Dark (1,16) e o botão de fechar do Lightbox, medidas e documentadas; a decisão segue pendente. Nenhuma cor foi alterada.

---

## v2.12.0 · 24 de novembro de 2026 · Lote 3 (Navegação): Tabs, Breadcrumb, Pagination e Menu, mais correções do Lote 2B (MINOR)

**Versão escolhida: MINOR (2.11.0 para 2.12.0).** Regra aplicada: seção 3 do `GOVERNANCE.md`, MINOR cobre "novo componente entra no DESIGN.md": entram Tabs, Breadcrumb, Pagination e Menu. Decisão do Renan. Ponto de atenção: a remoção de `--z-overlay` encaixa literalmente em "quebra compatibilidade reversa de tokens" (MAJOR); ela tinha um único uso, migrado na mesma versão, e fica registrada como pergunta em aberto. Nenhuma regra do GOVERNANCE mudou.

**Adicionado**
- `css/components/tabs.css` e `js/tabs.js`: item de 40px com a linha de 1,5px incluída na altura (sem desconto), linha-base de 1px sob a lista, SemiBold quando selecionado, foco quadrado 88 por 48. `role=tablist|tab|tabpanel`, tabindex móvel, setas com ativação automática, Home e End, abas desabilitadas puladas. Sem JavaScript, o primeiro painel fica visível e os outros ficam `hidden`.
- `css/components/breadcrumb.css`: `nav` com `ol`, anel de foco só em volta do rótulo, último item sem separador, página atual com `aria-current="page"`.
- `css/components/pagination.css`: itens 36 por 36 com raio 12, atual com preenchimento escuro, Prev e Next desabilitados com `aria-disabled` e sem `href`, reticências decorativas.
- `css/components/menu.css` e `js/menu.js`: painel com borda incluída no layout (238 = 220 + 16 + 2), `--z-popover`, itens de 36px, tom Danger, divisor, opção escolhida com `menuitemradio` e check. Setas, Home, End, Esc devolve o foco ao gatilho, Tab fecha.
- Quatro páginas de docs pelo gerador genérico, grupo "Navigation" no menu lateral, suporte a `scripts` e `navGroup` nos dados (`scripts/docs-layout.mjs`, `scripts/build-components-doc.mjs`). Cobertura: 180 de 196 variantes com CSS.

**Alterado**
- Header do site usa `--z-sticky` (10), antes `--z-overlay` (100). Escala final: base 0, raised 1, sticky 10, modal-scrim 100, modal 200, popover 300, tooltip 400, notification 500.
- Rotação do Spinner passa a ser linear (decisão do Figma Core); o pulso de redução de movimento e o do Skeleton continuam em ease-in-out.
- Trilho do Progress usa `--color-border-input` (Figma `Border/Utilities/Input`): trilho contra a página 3,12:1 no Light e 3,19:1 no Dark; preenchimento contra o trilho 6,23:1 e 5,35:1.
- Regra da borda (seção 5): Input, Textarea, Select, Checkbox, Radio e Switch confirmados com `strokesIncludedInLayout` verdadeiro.

**Removido**
- Token `--z-overlay` e a menção a `--z-max` (9999) no texto, que nunca existiu em `tokens.css`.

**Corrigido**
- Deslocamento interno dos campos: o texto e o ícone ficam a 13px da borda (12 mais 1), como no Figma; antes ficavam a 12px. Textarea também no topo. O tamanho externo não muda.
- Polegar do Switch a 5,5px da borda (4 mais 1,5), antes a 4px.
- Foco do Icon Button: o `button:focus-visible` do `reset.css` trocava o raio para 4px e quadrava o botão; o raio agora é repetido na regra de foco (e o mesmo em Tabs, Breadcrumb, Pagination e Menu).
- Lacunas de contraste: o trilho do Progress sai da lista; trilho do Spinner e Skeleton ficam como lacunas documentadas, com o motivo.

---

## v2.11.0 · 24 de novembro de 2026 · Lote 2B (Indicadores e dicas): Tooltip, Progress, Spinner, Skeleton e Icon Button, escala de z-index e correções do Lote 2A (MINOR)

**Versão escolhida: MINOR (2.10.0 para 2.11.0).** Regra aplicada: seção 3 do `GOVERNANCE.md`, MINOR cobre "novo componente entra no DESIGN.md": entram Tooltip, Progress, Spinner, Skeleton e Icon Button. Nenhuma regra do GOVERNANCE mudou.

**1. Componentes**
- `css/components/tooltip.css` (`.tooltip--top|bottom|left|right`), `progress.css`, `spinner.css`, `skeleton.css` (`.skeleton--text|title|avatar|block`) e `icon-button.css` (`.icon-btn--primary|ghost`). Elementos nativos, sem JavaScript, sem `opacity` no disabled, `forced-colors` tratado, foco do Hope (2px, offset 2px).
- Progress é um `div` com `role="progressbar"` e não um `<progress>`: testado em Chromium, Firefox e WebKit, o elemento nativo bate com a geometria nos três, mas o Firefox não anima o preenchimento (`::-moz-progress-bar` ignora a transição). Os cinco valores do Figma têm classes `.progress__bar--0` a `--100`; outro percentual usa `--progress-value`.
- Spinner: anel de 24px com 2,4px de espessura e arco de cerca de 99 graus, uma volta por segundo em ease-in-out; em `prefers-reduced-motion` vira pulso de opacidade (sobrepõe a regra global com `!important`).
- Icon Button: `.icon-btn`, não um modificador de `.btn`, porque o `.btn` traz padding, gap e largura total abaixo de 768px.
- Skeleton: a duração do pulso não existe no Figma; o CSS usa dois períodos de `--duration-deliberate` (inferência, registrada como lacuna).

**2. Escala de z-index**
- Novos tokens do Figma: `--z-modal-scrim` (100), `--z-popover` (300), `--z-tooltip` (400) e `--z-notification` (500). O Toast troca o literal 500 por `var(--z-notification)`. Nenhum valor computado de `z-index` mudou no site. `--z-overlay` continua sendo o header (100) e não é alias do scrim. Divergência com o texto antigo do DESIGN registrada na seção 8 do DESIGN-IMPLEMENTATION.

**3. Correções do Lote 2A**
- Toast: variante Default removida (era idêntica a Info); o Figma tem quatro tipos e Info é o padrão.
- Papéis: Error com `role="alert"`, Warning, Info e Success com `role="status"`; a documentação explica que as regiões vivas anunciam conteúdo inserido dinamicamente (MDN).
- Dismiss do Alert e do Toast: pseudo-elemento transparente leva a área de clique a 24 por 24 (WCAG 2.5.8) sem mudar o layout e sem encostar na ação.
- Seção 5 do DESIGN-IMPLEMENTATION: a regra da borda passa a ser decidida pela propriedade `strokesIncludedInLayout` do Figma (falso: Button, Icon Button, Badge descontam; verdadeiro: Alert, Toast, Tab, Tag, Accordion item não descontam; campos e controles a verificar).
- Banner: o emoji segue o Body/Medium sm do Figma e a lacuna `banner-emoji-style` foi removida.

**4. Páginas de docs**
- Cinco páginas novas pelo gerador genérico (Tooltip, Progress, Spinner, Skeleton, Icon Button), com lacunas: `tooltip-positioning`, `tooltip-hover-focus-behavior`, `progress-indeterminate-not-designed`, `progress-native-element`, `spinner-easing-observation`, `skeleton-duration`, contrastes medidos. Páginas Alert e Toast atualizadas.
- Cobertura: 146 de 193 variantes com CSS (eram 124 de 193).

---

## v2.10.0 · 23 de novembro de 2026 · Lote 2A (Mensagens): Alert, Toast, Banner e Empty state, texto de apoio fora do label (MINOR)

**Versão escolhida: MINOR (2.9.0 para 2.10.0).** Regra aplicada: seção 3 do `GOVERNANCE.md`, MINOR cobre "novo componente entra no DESIGN.md": entram Alert, Toast e Empty state, e o Banner passa a ser o Notice do Figma. Sem token novo e sem classe removida. Versões: `DESIGN.md`, `DESIGN-IMPLEMENTATION.md` e `tokens.css` (cabeçalho) 2.10.0, `GOVERNANCE.md` 1.6.1 e `PATTERNS.md` 1.1.2 sem mudança.

**1. Alert, Toast e Empty state**
- `css/components/alert.css` (`.alert--info|success|warning|error`), `toast.css` (`.toast--default|success|warning|error|info`) e `empty-state.css`. Elementos nativos, sem JavaScript, ícones Phosphor inline pelo mecanismo `.icon` existente, cor do ícone pelos tokens `--icon-color-*` (o `--icon-color` do Figma, que tem modos, vira esse conjunto de tokens no CSS). Foco com o anel de 2px com 2px de espaço, `forced-colors` com cores do sistema.
- Alert: ícone de 20px, conteúdo (título, descrição, ação) e dismiss de 16px. Toast: sombra `--shadow-lg`, camada 500 (literal: a escala de z-index para em `--z-modal`). Empty state: ícone de 48px (`--icon-color-tertiary`), título pela classe (o nível do cabeçalho é de quem usa) e o Button Primary do Hope.
- Medido no navegador contra o Figma: Alert 104,4 (105), Toast 68,4 (69), Banner 52,8 (53), Empty state 268,8 (269). Alert e Toast não descontam a borda do padding: o Figma inclui o traço no layout (regra e exceção em `DESIGN-IMPLEMENTATION.md`, seção 5).

**2. Banner**
- `.banner` segue o Notice do Figma: fundo `--color-bg-accent-secondary`, sem borda, padding 16 e 24, texto Medium em `--color-text-accent-default`. O `.banner--wip` fica como modificador legado, com os valores antigos, para `case-studies/sb-home-redesign.html` não mudar.

**3. Texto de apoio fora do label (Checkbox, Radio, Switch)**
- O texto de apoio sai do `<label>` e é ligado por `aria-describedby`: o nome acessível passa a ser só o rótulo. Layout igual ao do Figma (medido, 0 de diferença). A área de clique passa a ser a caixa e o rótulo.

**4. Páginas de docs**
- Quatro páginas novas (Alert, Toast, Banner, Empty state) pelo gerador genérico, com lacunas medidas: contraste da borda do Alert (Info no Dark 2,26:1, Warning no Light 2,63:1) e do Toast (1,29:1), área de clique do dismiss (16 por 16), papéis ARIA por urgência, região e tempo do Toast, estilo do emoji do Banner, Default e Info do Toast quase idênticos (1,43:1 Light, 1,15:1 Dark).
- Cobertura: 125 de 194 variantes com CSS (eram 115 de 194).

---

## v2.9.0 · 23 de novembro de 2026 · Lote 1 (Forms): Input, Textarea, Select, Checkbox, Radio e Switch, regra única da borda dentro da caixa (MINOR)

**Versão escolhida: MINOR (2.8.1 para 2.9.0).** Regra aplicada: seção 3 do `GOVERNANCE.md`, MINOR cobre "novo componente entra no DESIGN.md": entram seis componentes, em `css/components/`, e dois tokens. Não é MAJOR: nenhum nome ou classe existente foi removido. Versões: `DESIGN.md`, `DESIGN-IMPLEMENTATION.md` e `tokens.css` (cabeçalho) 2.9.0, `GOVERNANCE.md` 1.6.1 (PATCH, ver item 6) e `PATTERNS.md` 1.1.2 sem mudança.

**1. Tokens novos (dois, ambos já no Figma Foundation)**
- `--border-width-medium: 1.5px` (Figma `Stroke/medium`), ao lado de `--border-width-normal` e `--border-width-accent`.
- `--color-border-input` (Figma `Border/Utilities/Input`): Light `--color-night-400` (3,12:1 sobre branco), Dark `--color-night-500` (3,19:1 sobre o fundo escuro). O `--color-border` do campo media 1,29:1 e não passava de 3:1 (WCAG 1.4.11).
- O snapshot `docs/data/figma-tokens.json` (leitura de 20/11/2026) ainda não tem `Border/Utilities/Input` e traz `Stroke/medium` sem code syntax: precisa de um novo snapshot do Figma. A página de tokens mostra os dois como "not in Figma" até lá.

**2. Regra única da borda dentro da caixa**
- Uma borda desenhada dentro da caixa no Figma é descontada do padding no CSS, com um token dentro de `calc()`; nunca `box-shadow: inset` (some no modo de alto contraste do Windows). Escrita em `DESIGN-IMPLEMENTATION.md`, seção 5. Vale para Button (D-23), Badge Neutral, Input, Textarea e Select. Nos campos, uma custom property (`--field-border-width`) guarda a borda do estado (1px, 1,5px no Error) para a caixa não mudar de tamanho.
- Badge Neutral passa de 30,8px para 28,8px de altura (os outros estilos já tinham 28,8) e fica 2px mais estreito: o traço de 0,8px deixa de somar ao box. A lacuna `badge-neutral-height` fecha.

**3. Componentes novos (Lote 1)**
- `css/components/field.css` (o que Input, Textarea e Select compartilham: `.field`, `.field__label`, `.field__control`, `.field__icon`, `.field__help` e a caixa do controle) e `input.css`, `textarea.css`, `select.css`, `checkbox.css`, `radio.css`, `switch.css`. Controles nativos com `appearance: none`, sem JavaScript. Estados: Hover, Focus (`:focus-visible`, anel de 2px com 2px de espaço), Error (`aria-invalid="true"`, borda de 1,5px, o texto do valor não muda, a mensagem vai no texto de apoio), Disabled (atributo `disabled`, sem `opacity`). Eixo Value dos campos: Empty (placeholder) e Filled. Switch sem Error. Marca do Checkbox por máscara (a cor é um token) e regras de `forced-colors`.
- Hover de Checkbox, Radio e Switch vale com o ponteiro sobre o rótulo inteiro (inferência; o Figma define só no controle). O painel de opções do Select é o do navegador (o Menu não está no código).
- Figma a CSS: 63 variantes (Input 10, Textarea 10, Select 10, Checkbox 15, Radio 10, Switch 8), todas com CSS.

**4. Páginas de docs**
- Seis páginas novas pelo gerador genérico (`example.markup` estático no conteúdo). Lacunas conhecidas registradas nos dados, com medidas: contraste do `--color-border-input` sobre a superfície Secondary (2,91:1 Light e 2,83:1 Dark), `select-options-panel`, resize do Textarea, hover no rótulo, nome acessível que inclui o texto de apoio, entre outras; e `tag-border-contrast` como nota para o lote do Tag.
- Cobertura: 115 de 194 variantes com CSS (eram 52 de 179). O inventário passa a contar o eixo Value de Input, Textarea e Select (5 para 10 variantes cada).

**5. Rótulo de documentação**
- `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` listam os Forms no código e a regra da borda.

**6. GOVERNANCE 1.6.1 (PATCH)**
- Três trechos que ainda diziam o contrário da v1.6 foram reescritos com o menor ajuste: os anti-padrões "Componente preventivo" (agora "Componente sem desenho") e "Componente para um único uso" (seção 9), e "YAGNI vence sofisticação" (agora "Simplicidade vence sofisticação", seção 10). Também o comentário sobre `.badge--warning` em `DESIGN-IMPLEMENTATION.md`. Nenhuma regra mudou. PATCH porque é refinamento de texto (seção 3).

---

## v2.8.1 · 23 de novembro de 2026 · Site de docs: um layout para todas as páginas, um gerador de componentes e a página de tokens com o componente Table (documentação, PATCH)

**Versão escolhida: PATCH (2.8.0 para 2.8.1).** Regra aplicada: seção 3 do `GOVERNANCE.md`, PATCH cobre "melhoria de documentação sem mudança técnica". Mudaram `docs/`, `scripts/` e `docs/docs.css`; nenhum token, classe ou CSS de componente mudou, e `css/hope.css` só muda no comentário de versão. Os cabeçalhos de versão foram atualizados para 2.8.1 (`tokens.css`, `DESIGN.md`, `DESIGN-IMPLEMENTATION.md`), como na 2.8.0; a entrada 2.6.18, também só de docs, os deixou como estavam. `GOVERNANCE.md` segue em 1.6 e `PATTERNS.md` em 1.1.2.

**1. Um gerador para as páginas de componentes**
- `scripts/build-components-doc.mjs` monta cada página a partir de `docs/data/components-content.json` e do mapa, sem nome de componente no código: título e descrição, exemplo ao vivo (classes reais do `css/hope.css`), o HTML do mesmo exemplo num `<details>` nativo (fechado, funciona com teclado e sem JavaScript) e as informações essenciais. Os campos novos `example`, `essential` e `mapKeys` do conteúdo dizem o que cada página mostra.
- Button (os 7 estilos, Medium e Small Ghost, em Default e Disabled), Link e Separator passam ao layout novo. Hover e Focus não viram exemplos separados. As seis seções de dados (Figma vs code, In Figma no code yet, In code no Figma, Known gaps, Figma reference, Code reference) seguem nos JSON e não são mostradas.
- Novo `scripts/docs-kit.mjs` com o markup da Table do Hope e as seções do modelo.

**2. Página de tokens com a Table**
- Uma Table por grupo de tokens, com `role="region"`, legenda, `th scope` e `tabindex="0"`. Colunas Token, Light, Dark, Figma, CSS (computed) e Status; o swatch é decorativo (`aria-hidden`) e o valor em texto vem junto. Grupos sem cor e sem diferença no Dark usam uma coluna Value, alinhada ao fim quando é numérica. Os status continuam vindo da mesma comparação e de `accepted-divergences.json`.
- As tabelas de resumo, divergências, aceitas e da página de revisão também usam a Table. A linha de entrada "stale" da tabela de divergências aceitas, que usava `colspan`, virou células separadas (o contrato da Table não aceita `colspan`).

**3. Índice e layout antigo**
- `docs/components/index.html` é gerado dos dados e lista só páginas que existem. Removidas a seção "In Figma, no code yet" e a frase "Components that exist in Figma and have no CSS. From design-organization/DESIGN.md. They enter the docs when they are implemented, in batches by family (GOVERNANCE v1.6). No pages."
- O menu lateral lista os componentes de `components-content.json`. Removidos o template clássico (container, `case-layout`, "On this page"), `.docs-table*`, `.docs-content`, `.docs-cols`, `.docs-demo-grid`, `.docs-swatches` e o código morto dos geradores.
- `docs:check` falha se uma página de `docs/` não tiver os marcadores do layout.

---

## v2.8.0 · 23 de novembro de 2026 · Componente Table, geometria do Badge, GOVERNANCE v1.6 e layout das páginas de docs (MINOR)

**Versão aprovada pelo dono: MINOR (2.7.0 para 2.8.0).** Pela seção 3 do `GOVERNANCE.md`, MINOR cobre "novo componente entra no DESIGN.md": entra o componente Table (`css/components/table.css`). A mesma versão fecha o trabalho do Prompt 17 (geometria do Badge, `.badge--success` no token, GOVERNANCE v1.6) e do Prompt 19 (layout das páginas de docs, guarda de fonte mono). Sem token novo e sem quebra: nenhum nome ou classe existente foi removido. Versões: `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` 2.8.0, `tokens.css` (cabeçalho) 2.8.0, `GOVERNANCE.md` 1.6 e `PATTERNS.md` 1.1.2 (só "quatro testes" vira "três testes").

**1. Badge: geometria do Figma e token no Success**
- `.badge` passa a padding 4px 12px (`--space-1`, `--space-3`) e line-height 1.6 (literal, o projeto não tem token de line-height), como no Figma. Os badges do site crescem cerca de 3,3px: 25,5 para 28,8 nos Ancora e 27,5 para 30,8 nos Neutral (o Figma tem 29 em todos). O Neutral fica 1,8px acima do Figma porque a borda do CSS soma à caixa; fica como débito, no mesmo padrão do Button (D-23). Em 390px a lista de tags do `sb-home-redesign` passa a quebrar em duas linhas.
- `.badge--success` usa o token `--color-bg-positive-secondary` (12% no Light, igual ao literal anterior; sólido no Dark, o que muda só o `design-system.html` no tema escuro). A borda do Badge Neutral continua em `--border-thin` (0,8px); o Figma passou a ligá-la a `Stroke/hairline`, sem mudança no CSS (a publicação do Core é do dono).

**2. DESIGN-IMPLEMENTATION seção 15**
- Removido o rascunho antigo de link editorial em prosa (`.prose a` e `a.link`), que nunca foi implementado. `.link` é o componente Link do Figma.

**3. GOVERNANCE v1.6 (MINOR)**
- Abolida a regra "o componente só entra no CSS quando houver uso" (seção 8, "O teste do projeto real" e "Quando expandir"). Os componentes do Figma entram em lotes por família (Lotes 0 a 4), a partir do Figma, com ou sem uso no site. Decisão do dono (D-16, D-33).
- Os quatro testes da seção 9 viram três: removido o teste 4 ("projeto real"). Atualizadas as menções em `GOVERNANCE.md`, `PATTERNS.md`, `DESIGN.md` e no texto do site de docs. Nenhuma outra regra mudou; a seção 7 não foi tocada.

**4. Diário de decisões v0.10**
- `docs/case/decisoes-hope.md` atualizado (D-01 a D-33), substituindo a versão anterior sem mesclar.

**5. Componente Table (CSS) e página de docs**
- `css/components/table.css`: `.data-table` (wrapper com borda, raio, fundo, rolagem horizontal e anel de foco), `.data-table__grid`, `.data-table__caption` (e `--hidden`), `.data-table__head-cell`, `.data-table__row-header`, `.data-table__cell` e os modificadores `--end` para colunas numéricas (`text-align: end` e números tabulares). O bloco se chama `data-table` porque o Tailwind já traz um utilitário `.table`. Só tokens existentes; sem zebra, hover de linha, cabeçalho fixo, ordenação ou seleção. Contrato de marcação: wrapper `role="region"` com `aria-labelledby` e `tabindex="0"`, legenda, `th scope`, sem `rowspan` nem `colspan`.
- Figma a CSS: 3 unidades e 8 variantes (Table 2, Table Header Cell 2, Table Cell 4), todas com CSS. Cobertura total: 52 de 179 variantes com CSS (eram 44 de 171). Nova página `docs/components/table.html` e a tabela de variantes da página Badge passa a usar o Table do Hope.

**6. Docs: layout modelo, fonte e verificação**
- Página Badge com o layout `ds` (menu lateral no padrão da `design-system.html`, cartão de exemplo, HTML revelado por `<details>`). Menu lateral com largura fixa de 184px, sem token.
- Nenhuma pilha de fonte mono existia em `docs.css`, nos geradores ou nas páginas; `code`, `pre`, `kbd` e `samp` das docs agora declaram `var(--font-body)`, e o `docs:check` falha se aparecer uma pilha mono nesses arquivos.

**7. Diário de decisões v0.11**
- `docs/case/decisoes-hope.md` atualizado (D-01 a D-36), substituindo a versão anterior sem mesclar.

---

## v2.7.0 · 20 de novembro de 2026 · Renomeação semântica dos tokens (Figma Foundation), Button completo, anel de foco em outline, Badge Draft removido (MINOR)

**Versão aprovada pelo dono: MINOR (2.6.17 para 2.7.0).** Pela seção 3 do `GOVERNANCE.md`, MINOR cobre nova família de tokens e "expansão de escala (mais tamanhos, mais variantes)". Entram 14 tokens semânticos novos e 4 variantes de Button (Accent, Inverse, Destructive, Small Ghost). Não é MAJOR porque a renomeação não quebra a compatibilidade reversa: os 28 nomes antigos continuam funcionando como alias (`--antigo: var(--novo)`). Única quebra real: a classe `.badge--draft` foi removida **sem alias** (nenhuma página do site a usava; só o `design-system.html` e as páginas de docs). Os nomes antigos dos tokens são aliases deprecated e só saem numa futura versão MAJOR. Versões: `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` 2.7.0, `tokens.css` (cabeçalho) 2.7.0, `GOVERNANCE.md` 1.5 e `PATTERNS.md` 1.1.2 sem mudança (precedente da v2.6.17). A entrada v2.6.18 (só docs) continua válida como história.

**1. Renomeação (tabela `token-rename-2026-11-20.md`)**
- Gramática Property/Role/Level[ Modifier]; níveis Default, Secondary, Tertiary, Strong; Inverse para texto, ícone e borda sobre o preenchimento contrastante.
- 28 nomes antigos viram alias deprecated em `css/tokens.css` (`/* deprecated 2026-11, use --novo */`). Todos os usos em `css/`, `docs/`, `scripts/` e HTML foram trocados pelos nomes novos (50 substituições fora de `tokens.css`).
- `--icon-color-on-neutral` vira `--icon-color-neutral`; `.icon--on-neutral` vira `.icon--neutral`. Os antigos seguem como alias.
- Valores: `--color-bg-neutral-secondary` passa a Night/800 e `--color-text-neutral-secondary` a Night/300, em todos os modos. Único uso antigo era `.badge--draft` (removido).

**2. Tokens novos (valor Light também no dark, marcados `TODO dark mode`)**
- `--color-error-deep`, `--color-bg-danger-hover`, `--color-bg-neutral-tertiary`, `--color-text-neutral-tertiary`, `--color-border-neutral-default`, `--color-border-neutral-strong`, `--color-bg-neutral-inverse` (dark `#0d0d0f`), `--color-text-neutral-inverse` (dark `#ffffff`), `--focus-ring-width`, `--focus-ring-gap`.
- Derivados de primitivos existentes pelo snapshot do Figma de 20/11/2026 (valores Light em `:root`, valores Dark em `[data-theme="dark"]`, sem `TODO dark mode`): `--color-bg-brand-default`, `--color-bg-brand-hover`, `--color-text-brand-inverse`, `--color-bg-accent-default`, `--color-bg-accent-hover`, `--color-text-accent-inverse`, `--color-bg-danger-default`, `--color-bg-positive-default`, `--color-text-positive-inverse`, `--color-text-danger-inverse`.
- Dark dos 10 derivados, do Figma: `bg-brand-default` Tide, `bg-brand-hover` Anchor, `text-brand-inverse` Ink, `bg-accent-default` Daybreak, `bg-accent-hover` Solar, `text-accent-inverse` Ink, `bg-danger-default` Night/error-soft, `bg-positive-default` Night/success-soft, `text-positive-inverse` e `text-danger-inverse` Cloud. Seguem com `TODO dark mode` a família Neutral e `--color-bg-danger-hover` (no Figma o Dark é igual ao Light de propósito).
- Não criado: `--color-bg-brand-tertiary` (Figma: Sky a 40% no Light, Anchor a 15% no Dark; sem token equivalente no CSS). Novo token auxiliar: `--border-width-normal: 1px` (a largura sozinha, para `calc()`; `--border-normal` é um atalho e não entra em `calc()`).

**3. Button (Figma Core)**
- Medium: raio 12px, gap 8px, label 13px SemiBold, line-height 1.6, ícone 16px, borda de 1px em todos os estilos. No Figma a borda de 1px é desenhada por dentro; no CSS ela soma ao tamanho, então é subtraída do padding com `calc()`: Medium `11px 19px` (44,8px de altura) e Small Ghost `7px 15px` (36,8px), mesmo tamanho em todos os estados.
- Novos: `.btn--accent`, `.btn--inverse`, `.btn--destructive`, `.btn--ghost-sm`. Hover de Secondary e Ghost passa a seguir o Figma. Disabled por tokens, com especificidade que vence o hover.

**4. Anel de foco**
- De `box-shadow` de 3px para `outline: var(--focus-ring-width) solid var(--color-border-focus-ring)` com `outline-offset: var(--focus-ring-gap)`. Botão, Link, botão genérico, auth gate (fechar, olho, campo) e fechar do Lightbox. O campo do auth gate deixa de mudar a borda no foco.

**5. Badge**
- `.badge--draft` removido; `.badge--neutral` no lugar (`design-system.html`).

**6. Rodapé alinhado ao Figma (Footer, Style=Dark)**
- Superfície `--color-bg-neutral-default` (Ink) no lugar de Abyss; todo o texto em `--color-text-neutral-default`, sem variantes de branco translúcido; borda da barra inferior `--color-border-strong`; botões `.btn--inverse`. `.btn--footer` e suas regras saíram do `layout.css` e do HTML, sem nenhum override local de foco, hover ou disabled. Comentário `TODO dark mode`: a superfície do rodapé acompanha os tokens Neutral no tema escuro.

**7. Borda superior do rodapé em tokens (D-26)**
- `--border-width-accent: 3px` (Figma `Stroke/accent`), no mesmo padrão do `--border-width-normal`. A borda do rodapé usa `var(--border-width-accent) solid var(--color-border-accent-default)`; o resultado computado segue 3px sólido Solar. O Figma foi atualizado para o código.
- Snapshot do Foundation relido: `Stroke/thin` agora aponta para `--border-width-normal` e `Stroke/accent` para `--border-width-accent`. Comparador: 149 iguais, 2 diferentes (dark já conhecidos).

**8. Guarda no `docs:check` (D-28)**
- Falha se `components-content.json` ou `components-code-notes.json` faltarem enquanto houver páginas de componente, ou se um slug do conteúdo não tiver `docs/components/<slug>.html`. Itens já respondidos saíram das listas "unverified" de Button, Badge e Link.

**9. `case-studies/dotz backup.html` removido (D-27)**
- Página órfã, sem nenhuma referência funcional (só menções históricas em prosa) e sem CSS exclusivo.

**10. `--color-bg-brand-tertiary` criado (D-29)**
- Light `rgba(232, 240, 249, 0.40)` (Sky a 40%), Dark `rgba(28, 95, 168, 0.15)` (Anchor a 15%), iguais ao Figma. Reservado: nenhum componente usa. Chaves `bg-brand-tertiary` e `bg-brand-tertiary-dark` no YAML do `DESIGN.md`. Comparador: 150 iguais, 0 tokens do Figma sem token no CSS.

**11. Seção vazia nas páginas de componente (D-29)**
- O gerador deixa de renderizar "Not yet verified" (e a entrada do sumário) quando a lista `unverified` está vazia; só a página do Badge mudou.

**12. CSS dividido por componente (D-18)**
- `css/components.css` virou 17 arquivos em `css/components/` (um por família de componente) e `css/layout.css` virou 18 arquivos em `css/site/` (mais `site/animations.css`, que era `animations.css`). `tokens.css` e `reset.css` ficam como estavam; `auth.css` segue carregado por `js/auth.js` e `output.css` é o Tailwind.
- As páginas carregam um único `css/hope.css`, **gerado** por `npm run css:build` (`scripts/build-css.mjs`) na ordem fixa: tokens, reset, `components/*` em ordem alfabética, `site/*` na ordem original do `layout.css`, `animations`. O site continua carregando depois da camada de componentes porque sobrescreve `.btn`, `.logo-strip`, `.testimonial-card`, `.icon` e `.case-section__body`.
- `docs:check` falha se `css/hope.css` estiver defasado das fontes. Os geradores de docs, `docs/data/css-sources.json` e as páginas passaram a apontar para o agregado; a referência de código das páginas de componente continua citando o arquivo de origem.
- Refatoração pura: nenhum seletor, valor ou classe mudou. Verificado com estilo computado (hash por elemento, incluindo `::before` e `::after`, hover e foco por teclado) em 13 páginas, 3 larguras e 2 temas: 0 diferenças nas páginas do site; nas páginas de docs só mudou texto de prosa (menções ao nome dos arquivos).

**13. Diário de decisões v0.8**
- `docs/case/decisoes-hope.md` atualizado (D-01 a D-30, inclui o foco do Breadcrumb no Figma), substituindo a versão anterior sem mesclar.

**14. Prosa com os arquivos CSS reais**
- `DESIGN.md`, `DESIGN-IMPLEMENTATION.md`, `design-system.html`, comentários de `tokens.css`, a nota do inventário do Figma e o comentário do `check-docs.mjs` passaram a citar `css/components/<nome>.css`, `css/site/*.css` e `css/hope.css` em vez de `components.css` e `layout.css`. Nenhuma regra mudou.

**15. Arquivo solto `css/Untitled` removido**
- Arquivo de 22 bytes ("hero__body reveal-item"), colado sem querer no commit 359a1b9 (30/05/2026). Nenhuma página, script, configuração ou documento o referenciava.

**16. Lote 0: Badge Danger, Link e Separator no CSS**
- `.badge--danger` (fundo `--color-bg-danger-secondary` a 10%, texto `--color-text-danger-default`). `.badge--success` mantém o literal `rgba(74,159,107,0.12)` (o token `--color-bg-positive-secondary` dá o mesmo valor no Light, mas no Dark é uma cor sólida e mudaria o `design-system.html`); Danger usa o token. Success a 12% e Danger a 10% é decisão do dono (D-32).
- `css/components/link.css`: `.link` e `.link--small` (Default, Hover, Focus, Disabled). Sublinhado, sem ícone, Hover e Focus em negrito (alarga o texto cerca de 1px), anel de foco quadrado de 2px com 2px de espaço em `:focus-visible`, Disabled regular via `aria-disabled="true"`. Só classes novas: a regra global `a` não mudou e o site não usa `.link`.
- `css/components/separator.css`: `.separator`, linha de 1px em `--color-border`, largura total, `<hr class="separator" aria-hidden="true">`. Sem variante vertical (o Figma não tem).
- Não alterado, a decidir: a base `.badge` (padding 3px 10px, line-height 1.5, borda Neutral 0.8px) difere do Figma (4 e 12, 160%, 0.5; altura 25,5 contra 29). É usada nas páginas publicadas.

**17. Páginas de docs do Lote 0**
- Nova página `docs/components/separator.html`; as páginas de Badge e Link passam a ter exemplos ao vivo de todos os estilos e tamanhos (Hover e Focus interativos). `components-map.json`, `components-content.json`, `components-code-notes.json` e o inventário atualizados: Badge 5 de 5, Link 8 de 8, Separator 1 de 1. Cobertura total: 44 de 171 variantes com CSS (eram 34).
- Lacunas conhecidas revistas: saem o ícone na descrição do Link e a dúvida sobre o texto do Hover; entram o deslocamento do Hover e a borda de 0.5 do Badge Neutral sem variável.
- `docs/docs.css`: `.docs-content a:where(:not(.link))`, para o link de demonstração manter a cor do componente.

**18. Diário de decisões v0.9**
- `docs/case/decisoes-hope.md` atualizado (D-01 a D-32), substituindo a versão anterior sem mesclar.

**Débitos**
- Comparador de tokens: 150 iguais e 2 diferentes (`--color-bg-scrim-strong` e `--color-bg-icon-chip` no Dark, já conhecidos); nenhum token do Figma sem token no CSS.
- `--color-text-neutral-secondary` (Night/300) tem contraste baixo sobre fundo claro; hoje sem uso.
- Altura do Button Medium: 44,8px no código contra 45px no Figma (diferença de 0,2px do line-height 1.6).
- Pesquisa das superfícies escuras (decisão D-24): ver `docs/case/drafts/dark-surface-survey.md` (feita antes do alinhamento do rodapé). Sobre Ink, o anel de foco Anchor tem 3,01:1. O modo "Neutral surface" e o `data-surface` seguem adiados.
- `GOVERNANCE.md` seção 7 ainda lista `hope-demo.html`.

---

## v2.6.18 · 20 de novembro de 2026 · Site de docs: página de tokens com comparação ao Figma, páginas de Button, Badge e Link, página temporária de revisão dos 30 componentes com seletor de tema (documentação, PATCH)

**Versão escolhida: PATCH (2.6.17 para 2.6.18).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre "melhoria de documentação sem mudança técnica", e toda mudança gera entrada no changelog. Sem mudança de token, CSS ou componente. Nenhum arquivo do sistema Hope mudou, então os cabeçalhos de versão de `DESIGN.md`, `DESIGN-IMPLEMENTATION.md` e `tokens.css` seguem em 2.6.17; `GOVERNANCE.md` segue em 1.5 e `PATTERNS.md` em 1.1.2.

**1. Site de docs, fase 1 (`b2b43dc`)**
- `docs/` e `scripts/`: layout compartilhado, geradores e `docs/docs.css` (só tokens do Hope), com seletor de tema Light, Dark e System (mesmo mecanismo `data-theme` do CSS) e `noindex` em toda página.
- Página de tokens gerada de `css/tokens.css`: 163 tokens com valores Light e Dark calculados no navegador, comparados ao snapshot do Figma de 19/11/2026: 128 iguais, 2 diferentes (as duas de dark mode já adiadas), 1 divergência aceita (`--icon-color`) e 31 sem código no Figma. Divergências aceitas ficam em `docs/data/accepted-divergences.json`.
- `scripts/check-docs.mjs` (`npm run docs:check`) confere classes das demos contra o CSS real, `noindex`, cabeçalho e dados.

**2. Páginas de componentes (`1e412b7`)**
- Button (com Icon Button), Badge e Link, geradas de `docs/data/components-content.json`, `components-code-notes.json` e `components-map.json`. Demos ao vivo só para variantes que existem no CSS; o resto fica em "In Figma, no code yet". As diferenças entre Figma e código aparecem com classe (Atencao ou Informativo), sem decisão tomada.

**3. Página temporária de revisão (`0d1da6f`)**
- `docs/components/review.html`: as 30 unidades do inventário do Figma (172 variantes), 19 variantes com classe de CSS (Complete 2, Partial 2, Not created 26) e a tabela "Still to create" gerada dos dados. Lê as folhas de estilo de `docs/data/css-sources.json`, para continuar funcionando depois da reestruturação do CSS.
- `docs/data/css-structure-report.md`: investigação só de leitura da estrutura do CSS e proposta de divisão. Nada em `css/` foi alterado.

**4. `design-organization/hope-demo.html` removido (`796281b`)**
- Cópia derivada apagada de propósito pelo dono (decisão D-07). A conferência de componentes passa a ser o site de docs.

**Débitos**
- `GOVERNANCE.md`, seção 7, ainda lista `hope-demo.html` entre as cópias derivadas. Sem edição nesta versão.
- Sem mudança nos demais débitos e decisões pendentes desde a v2.6.17.

---

## v2.6.17 · 19 de novembro de 2026 · Diário de decisões do Hope (documentação, PATCH)

**Versão escolhida: PATCH (2.6.16 para 2.6.17).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre "melhoria de documentação sem mudança técnica", e toda mudança gera entrada no changelog. Nenhum token, regra de CSS ou componente mudou. Versões: `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` 2.6.17, `tokens.css` (só o comentário do cabeçalho) 2.6.17, `GOVERNANCE.md` 1.5 e `PATTERNS.md` 1.1.2 sem mudança.

**1. Novo arquivo: `docs/case/decisoes-hope.md`**
- Diário de decisões do Hope (material de case), em português. Esta cópia no repositório é a canônica; a cópia no Claude Project é derivada (mesma regra da seção 7 do `GOVERNANCE.md`). O arquivo veio da raiz como `CASE-decisoes-hope.md`.
- Verificação de NDA: o único trecho com nome de cliente era um item da seção "Como ler este documento", que citava dois produtos de clientes sob NDA. Foi reescrito para "remover referências a clientes sob NDA". Nenhum outro nome de cliente ou produto sob NDA no arquivo. Nenhuma outra edição de conteúdo.

**2. `vercel.json`: cabeçalho `X-Robots-Tag: noindex`**
- Novos cabeçalhos para `/docs/(.*)` e `/design-organization/(.*)`. Os dois redirecionamentos 301 não mudaram.
- **Isto não torna esses arquivos privados.** O Vercel serve a raiz do repositório inteira, então qualquer pessoa com a URL continua lendo os arquivos. O cabeçalho só pede aos buscadores que não indexem.

**Débitos**
- Os comentários do `components.css` (linhas 637, 683 e 713) e o `about.html` citam nomes de clientes; fora do escopo deste diário, sem decisão.
- `hope-demo.html` aparece como apagado na árvore de trabalho e ficou fora deste commit, por decisão do dono. Ao restaurar, as referências de versão dele estarão em 2.6.16.
- Demais débitos e decisões pendentes: sem mudança desde a v2.6.16.

---

## v2.6.16 · 19 de novembro de 2026 · Layout revertido: largura anterior mantida por decisão do dono (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.15 para 2.6.16).** Reverte um ajuste de valor, sem token novo nem renomeado. Versões: `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` 2.6.16, `tokens.css` (cabeçalho) 2.6.16, `GOVERNANCE.md` 1.5, `PATTERNS.md` 1.1.2.

**1. Reversão (commit `f88b60f`, `git revert` de `cb3404c`)**
- O dono não aprovou a nova largura de conteúdo. Voltam: `--content-max-width: 1280px` como teto (sem `--layout-*` nem alias), `max-width: 1200px` literal e a conta de 768px em diante do `.nav`, `240px 1fr` literal, `max-width: 68ch` na prosa e a conta antiga do `.cs-figure--full-bleed` (`34ch` e `128px`). Revert limpo, sem conflito. `css/layout.css`, `css/components.css` e `design-system.html` ficam idênticos ao estado de `ef7fea7`; `tokens.css` só difere pelo cabeçalho de versão. **As bordas (`ef7fea7`) ficam.**
- Verificado com larguras computadas (offsetWidth), 1024 / 1200 / 1366 / 1440 / 1920px, iguais às de antes da v2.6.15: `.container` e `.nav` 864 / 1040 / 1206 / 1280 / 1280; `.case-card__inner` igual; `.case-card` (faixa de ponta a ponta) 1024 / 1200 / 1366 / 1440 / 1920; `.case-content` 576 / 752 / 796 / 796 / 796. 75 valores comparados com a medição anterior, 2 diferenças, ambas só na posição (`left`) do `.case-card` e do `.case-card__inner` do `index` em 1024px, por causa da transformação de escala da animação de entrada no instante da captura; a largura é a mesma.
- **Problema que já existia no `.cs-figure--full-bleed` (não corrigido).** Em `dotz backup.html`, com movimento reduzido, a figura deveria encostar na borda esquerda do viewport (x = 0). Com a conta antiga ela fica em x = 0 só em 390px; em 768px fica em +94,2px, em 900px em +28,2px, em 1024px em -16px, em 1199px / 1200px em -103,5 / -104px e de 1366px em diante em -126,2px. Ou seja, nas telas largas a figura sai pela esquerda e sobra um vazio à direita. A classe só é usada no `dotz backup.html` e no `design-system.html`; nenhuma página ativa usa. A causa é a constante de `128px`, que não bate com o layout atual. Reportado, sem correção.

**2. Docs**
- `DESIGN.md` (seção Layout) e `DESIGN-IMPLEMENTATION.md` (seção 18) voltam à redação anterior à `cb3404c`, com uma nota nova de **divergência conhecida**: o Figma tem Layout/container 1040 e Layout/header 1200; o site renderiza o container em `min(1280px, 100% - 160px)` e o `.nav` na mesma largura. Decisão do dono, a corrigir no Figma; não reabrir como erro no próximo relatório de divergência.
- A escala de stroke do `DESIGN.md` e o trabalho de bordas não foram tocados.

**Débitos**
- Layout/* do Figma (container 1040, header 1200, reading 752): **decisão do dono: mantida a largura anterior (cap 1280, gutter mínimo de 80px, leitura 68ch); Figma Layout/* a alinhar.**
- Conta antiga do `.cs-figure--full-bleed` fora de alinhamento (acima).
- Nomenclatura dos tokens CSS contra o code syntax do Figma: pendente.
- Dark mode, adiado de propósito: `--color-bg-icon-chip` (CSS 14%, Figma 15%), `--color-bg-scrim-strong` dark e o anel extra do hover do vidro no dark.
- Literais de borda e de blur fora dos tokens: sem decisão.
- `.ds-sub` (títulos de subseção do `design-system.html`) é chrome da página, não um componente do Hope.
- Manutenção recorrente: ressincronizar `css/preflight-nomono.css` a cada upgrade do Tailwind.

---

## v2.6.15 · 19 de novembro de 2026 · Bordas e layout alinhados ao Figma (docs e código, PATCH)

**Atualização (v2.6.16): o item 2 (layout, `cb3404c`) foi revertido em `f88b60f` por decisão do dono. Valem só as bordas (item 1, `ef7fea7`).**

**Versão escolhida: PATCH (2.6.14 para 2.6.15).** Pela seção 3 do `GOVERNANCE.md`, é ajuste de valor para alinhar ao Figma, a fonte dos valores (seção 7). Os tokens de layout são novos, mas só espelham variáveis que o Figma já tinha e substituem o teto antigo (`--content-max-width`), sem família nova nem componente novo. Nenhuma variável CSS foi renomeada. Versões: `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` 2.6.15, `tokens.css` (cabeçalho) 2.6.15, `GOVERNANCE.md` 1.5, `PATTERNS.md` 1.1.2.

**1. Bordas (commit `ef7fea7`)**
- `--border-thin` 0,5px para **0,8px** (Figma Stroke/hairline, por papel). `--border-normal` e `--border-strong` seguem 1px (Stroke/thin; a força do strong vem da cor). Sem `--border-hairline`. Deslocamento de nome proposital (o "thin" do CSS é o "hairline" do Figma): mantém válidas as 33 referências a `--border-thin`.
- `DESIGN.md`: tabela "Escala de stroke" (Figma para CSS; medium 1,5, thick 2,4 e accent 3 sem token ainda).
- Verificado com estilo computado de todos os elementos, 7 páginas, 390 / 1024 / 1280px, antes e depois: **0 diferenças de borda**. No Chromium 0,5px, 0,8px e 1px renderizam todos como 1px (DPR 1 a 3).
- Larguras de borda escritas como literal, sem usar token (não alteradas): 21 declarações. 18 são `1px` (`components.css` 62, 74, 86, 98, 327, 917, 1257, 1616, 1625, 1686, 1840, 1921; `layout.css` 60, 258, 960; `auth.css` 82, 94, 238; cores sólidas ou translúcidas), 2 são `1.5px` (`components.css:1324`, `layout.css:1065`) e 1 é `3px` (`layout.css:909`, borda de acento). Nenhum literal de 0,5px no CSS. Nos exemplos do `DESIGN-IMPLEMENTATION.md` há dois `0.5px solid transparent` (botão e badge) que não batem com o CSS real (1px).

**2. Layout (commit `cb3404c`, revertido em `f88b60f`; descrição histórica)**
- Novos em `tokens.css`: `--layout-header: 1200px`, `--layout-container: 1040px`, `--layout-reading: 752px`, `--layout-sidebar: 240px`. `--content-max-width` ficou como **alias** de `--layout-container` (8 ocorrências no repositório; 4 usos de `var()` no CSS e na demo), então nenhuma referência antiga quebra. Os 3 usos de `var(--content-max-width)` no CSS passaram a `var(--layout-container)` ou `var(--layout-header)`.
- `.container`, `.case-card__inner` (e portanto hero, seções e rodapé): `min(var(--layout-container), 100% - 160px)`. **A partir de 1200px de viewport o conteúdo mede 1040px** (antes até 1280px). O gutter mínimo de 80px continua.
- `.nav`: o `max-width: 1200px` literal virou `var(--layout-header)` e a conta de 768px em diante usa `min(var(--layout-header), 100% - 160px)`. A linha do header fica em no máximo 1200px (em 1366px mede 1200, antes 1206; em 1440px, 1200, antes 1280). A partir de 1360px o header (1200) é 160px mais largo que o conteúdo das seções (1040), como no Figma.
- `.case-content`: `max-width: 68ch` (772 a 796px, conforme a fonte carregada) virou `var(--layout-reading)` (752px). `.case-layout`: `240px 1fr` virou `var(--layout-sidebar) 1fr`. 1040 - 240 - 48 = 752, então a prosa preenche exatamente a coluna.
- `.cs-figure--full-bleed`: a conta do breakout dependia de `68ch` e de uma constante de 128px que já não batia. Foi refeita com os tokens. Medido com movimento reduzido em `dotz backup.html`, de 390 a 1920px (9 larguras): a figura fica em x = 0 com largura igual à do viewport em todas.
- Larguras renderizadas (offsetWidth), 1024 / 1200 / 1366 / 1440 / 1920: `.container` 864 / 1040 / 1040 / 1040 / 1040 (antes 864 / 1040 / 1206 / 1280 / 1280); `.nav` 864 / 1040 / 1200 / 1200 / 1200 (antes 864 / 1040 / 1206 / 1280 / 1280); `.case-card__inner` igual ao `.container`; `.case-card` (faixa de ponta a ponta) 1024 / 1200 / 1366 / 1440 / 1920 (inalterada); `.case-content` 576 / 752 / 752 / 752 / 752 (antes 576 / 752 / 796 / 796 / 796).
- Efeitos visíveis em 1366 / 1440 / 1920px, sem overflow novo e sem barra horizontal: `index` sem mudança de altura; `about` +179 / +207 / +207px (hero e parágrafos quebram em mais linhas); `dotz` -161 / -209 / -209px (figuras 773 para 729px de largura, texto em mais linhas); `sb-home-redesign` -18 / -78 / -78px; `cloud-cost-intelligence` -209 / -250 / -250px. Mais linhas em: `.hero__body` no `about`, `.skill-card__body`, `.metric-desc`, `.persona__goal-card`, `.brand-list li`, `.case-lead__text`, parágrafos de `.case-section__body`, `h3` dos `highlight-card`, `.metric__label` e `dt` do `.case-hero__meta` no `cloud-cost-intelligence`.
- Docs: seção Layout do `DESIGN.md` (tabela dos quatro tokens e regra do gutter) e seção 18 do `DESIGN-IMPLEMENTATION.md`; texto do `design-system.html` sobre o `.nav`.
- Não alterado: `max-width: min(92vw, 1280px)` do lightbox (`components.css`, é a imagem ampliada, não o conteúdo).

**3. `--blur-glass` (só leitura, nada alterado)**
- Valor atual `blur(24px) saturate(1.5)`: o blur é o Blur/lg (24) do Figma; o saturate não é variável do Figma. O `.site-header` usa literais (`blur(30px) saturate(1.6)`, igual ao Blur/xl, e a versão `-webkit-` com `blur(20px)`, igual ao Blur/md) que não usam o token.

**Débitos**
- Largura do contêiner (Figma 1040 contra 1280 do CSS; leitura 752 contra 68ch): decisão do dono: mantida a largura anterior (cap 1280, gutter mínimo de 80px, leitura 68ch); Figma Layout/* a alinhar. O `cb3404c` foi revertido.
- ~~Bordas (mapeamento contra a escala de stroke)~~: resolvido em `ef7fea7`.
- Nomenclatura dos tokens CSS contra o code syntax do Figma: pendente.
- Dark mode, adiado de propósito: `--color-bg-icon-chip` (CSS 14%, Figma 15%), `--color-bg-scrim-strong` dark e o anel extra do hover do vidro no dark.
- Literais de borda e de blur fora dos tokens (lista acima): sem decisão.
- `.ds-sub` (títulos de subseção do `design-system.html`) é chrome da página, não um componente do Hope.
- Manutenção recorrente: ressincronizar `css/preflight-nomono.css` a cada upgrade do Tailwind.

---

## v2.6.14 · 19 de novembro de 2026 · Correções do relatório de divergência contra o Figma (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.13 para 2.6.14).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre correção de valor, de débito e de documentação. Nenhum token foi renomeado ou removido do CSS, nenhum valor renderizado mudou, e `--space-none` é um token novo sem consumidor (adição de um token, mas só de um zero que o Figma já tinha; não abre família nem componente, então segue PATCH). Versões dos arquivos: `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` 2.6.14, `tokens.css` 2.6.14 (cabeçalho), `GOVERNANCE.md` 1.5, `PATTERNS.md` 1.1.2.

Origem: relatório de divergência entre o snapshot do Figma de 19/11/2026 e o commit `76bdca6`. O Figma é canônico para valores; este repositório para prosa, regras e changelog (`GOVERNANCE.md`, seção 7, v1.5).

**1. `tokens.css`**
- Novo `--space-none: 0` na escala de espaçamento (Figma `Spacing/space-none`; o code syntax do Figma ainda aponta para `--space-1`, a corrigir no Figma).
- Cabeçalho "v1.4 · May 2026" virou v2.6.14 e passa a dizer que o Figma é a fonte dos valores.
- Comentário "Fluid type scale" corrigido: só display, h1, h2 e `--fs-body-xl` são fluidos.
- Comentário do `--fs-body-xl`: é o Body xl do Figma (tracking -1%), usado só no `.case-lead__text`. O Body lg (sem tracking) existe só no Figma, mantido de propósito sem token CSS.

**2. Bordas: não feito, aguarda decisão** (ver Débitos)

**3. `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` (valores do Figma vencem)**
- `text-tertiary-dark` #8888A0 para #9090A8; `link-hover-dark` de Daybreak para #FFD96B; `borda-dark` (#E0E0E8) virou `bg-neutral-hover-dark` (#E2E2E8). Primitivos `night-accent-hover`, `night-success-soft` e `night-error-soft` adicionados ao YAML.
- `bg-scrim-strong`: o dark no Figma é #000000 a 88% (`bg-scrim-strong-dark` adicionado ao YAML). Registrado como **divergência conhecida, pendente no CSS** (o CSS usa #0D0D0F a 88% nos dois temas).
- Dark `border-strong` #4A4A60 para #69697E e dark `text-3` #8888A0 para #9090A8 nos blocos de CSS. Aliases que se referiam a si mesmos (`--color-success: var(--color-success)` e os outros quatro) removidos.
- `--color-link`, `--color-link-hover` e `--color-focus-ring` marcados como nomes do code syntax do Figma, com o nome real do CSS ao lado (`--color-text-brand-primary`, `--color-text-brand-primary-hover`, `--color-border-focus-ring`). A decisão de nomenclatura segue pendente.
- Removidos por não estarem definidos em `tokens.css` nem usados em nenhum CSS, HTML ou JS: `--icon-xs` a `--icon-2xl` e `--icon-stroke` (e as classes `.icon--xs` a `.icon--2xl`), `--shadow-focus-error` e `--fs-code`. Os exemplos de código passaram a usar valor literal, com comentário.
- Nota nova: Body lg e Link existem no Figma sem token CSS, por decisão.

**4. `GOVERNANCE.md` v1.5 e `PATTERNS.md` v1.1.2**
- Seção 7 reescrita (fontes da verdade e ciclo de divergência); regra "Realidade vence documentação" removida das seções 6, 7 e 10; changelog retroativo da subseção do Tailwind (seção 11). `PATTERNS.md` tinha uma referência velha à precedência da seção 7, atualizada.

**Medições (bloco 0, só leitura)**
- Referências às variáveis em discussão para renomeação (focus-ring, brand-primary, accent-soft, positive-soft, danger-soft, material-*, night-*): o `output.css` não referencia nenhuma delas (0 em todas), então renomear no CSS não obriga a reconstruir o `output.css`.
- Largura do conteúdo, janelas de 1366 e 1440px: o 1280 de `--content-max-width` **é um teto do conteúdo, não do contêiner com gutters**. A largura é `min(1280px, 100% - 160px)`, com 80px de gutter de cada lado. Em 1366px o conteúdo mede 1206px; em 1440px, 1280px. Vale para `.container`, `.nav`, `.case-card__inner` (herói, seções, rodapé, cards). A coluna de prosa dos cases mede 772,5px (`.case-content`, `max-width: 68ch`, centralizada ao lado da barra lateral de 240px).

**Débitos e decisões pendentes**
- ~~**Bordas** (bloco 2 não feito).~~ Resolvido na v2.6.15 (`ef7fea7`). Texto original: `--border-thin` (0,5px, 33 usos), `--border-normal` (1px) e `--border-strong` (1px, cor forte) contra a escala de stroke do Figma (hairline 0,8, thin 1, medium 1,5, thick 2,4, accent 3). O nome `--border-thin` colide com o `thin` (1px) do Figma, então o mapeamento é ambíguo. No Chromium, 0,5px, 0,8px e 1px renderizam todos como 1px (testado em DPR 1, 1,25, 1,5, 2 e 3).
- **Nomenclatura** dos tokens CSS contra o code syntax do Figma (link, focus-ring, três soft, glass vs material, rampa Night): pendente.
- **Largura do contêiner:** decisão do dono na v2.6.16: mantida a largura anterior; Figma Layout/* a alinhar. Texto original: Figma `layout-container` 1040 (em um quadro de 1200 com gutters de 80) contra o teto de 1280 do CSS; e `layout-reading` 752 contra 772,5px (68ch). Pendente de decisão.
- **Dark mode, adiado de propósito:** `--color-bg-icon-chip` (CSS 14%, Figma 15%), `--color-bg-scrim-strong` dark e o anel extra do hover do vidro no dark.
- `.ds-sub` (títulos de subseção do `design-system.html`) é chrome da página, não um componente do Hope.
- Manutenção recorrente: ressincronizar `css/preflight-nomono.css` a cada upgrade do Tailwind.

---

## v2.6.13 · 19 de novembro de 2026 · Pilha monoespaçada do Tailwind removida do `output.css` e docs alinhadas às variáveis `size/*` do Figma (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.12 para 2.6.13).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre correção de débito técnico e melhoria de documentação sem mudança de token ou componente. Nenhum token, classe ou componente foi criado, removido ou renomeado, e o resultado renderizado não muda (0 diferenças medidas). O arquivo novo, `css/preflight-nomono.css`, é infraestrutura de build, não parte do sistema visual; por isso não é MINOR.

**1. Pilha monoespaçada do Tailwind (opção c)**
- Novo `css/preflight-nomono.css`: cópia de `node_modules/tailwindcss/preflight.css` (Tailwind v4.3.0) sem o `font-family` da regra `code, kbd, samp, pre`. Cabeçalho explica a mudança e que precisa ser ressincronizado a cada upgrade do Tailwind.
- `css/tailwind.css`: `@import "tailwindcss";` virou `@layer theme, base, components, utilities;` mais os imports de `tailwindcss/theme.css` (camada `theme`), `./preflight-nomono.css` (camada `base`) e `tailwindcss/utilities.css` (camada `utilities`). `--font-mono: initial;` no `@theme`.
- `css/output.css` reconstruído com `npm run build:css` (sem avisos). Tamanho 14.323 para 14.035 bytes. Linhas com `ui-monospace` no arquivo: 2 para 0, e nenhuma ocorrência de `Courier` nem `font-mono`. Efeito colateral: o arquivo versionado estava um pouco defasado em relação a um build novo (4 utilitários sem uso saíram, `.grow` passou a `.flex-grow`), sem efeito em nenhuma página.
- Verificado no repositório, antes e depois da reconstrução, nas 6 páginas que carregam o `output.css` mais o `design-system.html` (`index`, `about`, os 3 cases, `dotz backup`, `design-system`), 390 / 1024 / 1280px, todos os elementos, propriedades `font-family`, `font-size`, `line-height`, margin, padding, border, `box-sizing`, `display` e cor: **0 diferenças** (21 combinações, de 220 a 706 elementos cada). Nenhuma página carrega `output.css` e tem elemento `code`, `pre`, `kbd` ou `samp`, então a regra nunca se aplicava.
- Opções descartadas na análise: tirar o preflight inteiro (a) deu 7.959 diferenças de propriedade em 6.921 elementos; remover as linhas depois do build (b) funciona mas exige um passo pós-build a cada build.
- Passo de upgrade documentado em `GOVERNANCE.md`, seção 11.

**2. Docs alinhadas às variáveis `size/*` do Figma**
- Mobile igual a Desktop em H3 (16), Body (16), Body sm (13), Label (11) e Body xs (11). Lead: Desktop 19 e Mobile 16, code syntax `var(--fs-body-xl)`. Display, H1 e H2 seguem responsivos.
- Registrado em `DESIGN.md`, `DESIGN-IMPLEMENTATION.md`, `hope-demo.html` e `design-system.html`. Busca por H3, Body, Body sm, Body xs e Label descritos como fluidos ou divergentes: nada encontrado fora dos registros históricos de versões anteriores.
- Versão 2.6.13 em todos os arquivos.

**Débitos**
- ~~Pilha monoespaçada padrão do Tailwind no `css/output.css`~~: resolvido nesta versão.
- `.ds-sub` (títulos de subseção do `design-system.html`, uppercase, peso 600) é chrome da página, não um componente do Hope.
- Manutenção recorrente (não é débito): ressincronizar `css/preflight-nomono.css` a cada upgrade do Tailwind.

---

## v2.6.12 · 19 de novembro de 2026 · `--fs-h3` fixo em 16px e `--fs-body-xl` documentado como token fluido (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.11 para 2.6.12).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre ajuste de valor sem mudar a estrutura. Nenhum token foi criado, removido ou renomeado e nenhuma classe mudou. O valor de `--fs-h3` é alinhado ao Figma (mesmo critério da v2.6.8 com `--fs-body` e da v2.6.11 com `--fs-body-sm`), a troca de token no `.case-section__subtitle` não muda nenhum estilo computado, e o resto é documentação.

**1. `--fs-h3` fixo em 16px (Figma Heading/H3)**
- `tokens.css`: `clamp(14px, 1.5vw, 16px)` virou `16px`. O nome do token não mudou.
- `.case-section__subtitle` (`components.css`): `font-size` de `var(--fs-body)` para `var(--fs-h3)`. Verificado com estilo computado de todos os elementos (font-family, font-size, line-height, margin, padding, border, box-sizing, display, cor), 3 páginas de case, 390 / 1024 / 1280px, antes e depois da troca: **0 diferenças**. São 34 subtítulos (7 no `dotz`, 10 no `sb-home-redesign`, 17 no `cloud-cost-intelligence`), 16px em todos.
- Efeito do valor fixo, medido em 7 páginas (`index`, `about`, os 3 cases, `dotz backup` e `design-system`), 390 / 1024 / 1280px, mesmas propriedades: 20 elementos e 40 diferenças de propriedade, todas em `font-size` e `line-height`, nenhuma outra. Em 1280px nada muda.

| Seletor | 390px | 1024px | Line height |
|---------|-------|--------|-------------|
| `.result-card__title` (`cloud-cost-intelligence` 1, `design-system` 2) | 14 para 16px | 15,36 para 16px | 19,6 / 21,5 para 22,4px |
| `.persona__name` (`dotz` 1, `dotz backup` 1) | 14 para 16px | 15,36 para 16px | 19,6 / 21,5 para 22,4px |
| `.persona__avatar` (`dotz`, `dotz backup`) e 1 `.is-zoomable` no mesmo bloco | 14 para 16px | 15,36 para 16px | 24,5 / 26,9 para 28px (herdado) |
| `.ds-topbar__title` e o texto de amostra do `h3` (`design-system`) | 14 para 16px | 15,36 para 16px | 24,5 / 19,6 e 26,9 / 21,5 para 28 / 22,4px |

- Verificado em 390 / 1024 / 1280px: `.persona__name`, `.result-card__title` e `.ds-topbar__title` renderizam 16px. `.ds-component__title` está definido no CSS do `design-system.html`, mas nenhum elemento da página usa a classe, então não há o que medir.
- Sem regressão: o `.result-card__title` deixa de ficar menor que o corpo de 16px ao redor em celular.

**2. `--fs-body-xl` documentado como token fluido (sem mudança de CSS)**
- `clamp(16px, 1.7vw, 19px)` mantido. Passa de "divergência aceita" a **token fluido documentado, extremos iguais ao Figma**: Desktop 19px e Mobile 16px. É o único token de texto de corpo fluido (Display, H1 e H2 também são fluidos, mas são títulos).
- O CSS interpola entre cerca de 941px (1,7vw igual a 16px) e cerca de 1118px (1,7vw igual a 19px); abaixo disso é 16px e acima é 19px. Valores intermediários, como 17,408px em 1024px, são esperados e não são divergência. Atenção: o texto da decisão dizia 768px como início da interpolação. Medido: 16px em 768px e em 941px; a interpolação só começa em cerca de 941px.
- Único consumidor: `.case-lead__text` (peso 500, line height 1,7, tracking -0,01em), 8 instâncias nas 3 páginas de case (5 no `dotz`, 1 no `sb-home-redesign`, 2 no `cloud-cost-intelligence`), mais 1 no `dotz backup.html`.
- Lista de divergências fluidas da v2.6.11: `--fs-h3` removido (alinhado), `--fs-body-xl` reescrito como token documentado. A lista deixa de existir.

**3. Docs atualizados**
- `DESIGN.md`, `DESIGN-IMPLEMENTATION.md`, `hope-demo.html` e `design-system.html` (valor do `--fs-h3`, tabelas, texto de tipografia, nota do `--fs-body-xl`). Versão 2.6.12 em todos. `PATTERNS.md` e `GOVERNANCE.md` não citam esses tokens e não foram alterados.

**Débitos**
- ~~`--fs-h3` fluido~~ e ~~`--fs-body-xl` como divergência~~: fechados nesta versão.
- Pilha monoespaçada padrão do Tailwind no `css/output.css` (preflight de `code, kbd, samp, pre`), sem efeito visual. Aceito como débito.
- `.ds-sub` (títulos de subseção do `design-system.html`, uppercase, peso 600) é chrome da página, não um componente do Hope.

---

## v2.6.11 · 19 de novembro de 2026 · `--fs-body-sm` fixo em 13px e divergências fluidas documentadas (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.10 para 2.6.11).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre ajuste de valor sem mudar a estrutura. Nenhum token foi criado, removido ou renomeado e nenhuma classe mudou; só o valor de `--fs-body-sm`, para alinhar ao Figma, como foi feito com `--fs-body` na v2.6.8.

**1. Decisão do item 2 (v2.6.10): opção B**
- `tokens.css`: `--fs-body-sm: clamp(12px, 1vw, 13px)` virou `13px` fixo (Figma Body/Regular/body-sm). Line height do `.skill-card__body` mantido (1,7).
- `.skill-card__body` e `.persona__role` renderizam 13px em 390, 1024 e 1280px (conferido no estilo computado).

**2. O que muda (selector, antes e depois)**
Antes: 12px (390 e 1024px) e 12,8px (1280px). Depois: 13px nas três larguras. Seletores que usam o token, vistos nas 5 páginas:
- `index`: `.skip-link`, `.nav__link`, `.btn`, `.badge`, `.metric__label`, `.testimonial-card__profile-link`, `.testimonial-card__role`, `.footer__motto`.
- `about`: `.skill-card__body` (line height 20,4 / 20,4 / 21,76px para 22,1px), `.experience-item__company`, `.experience-item__role`, `.experience-item__highlight`, mais os comuns (`.skip-link`, `.nav__link`, `.btn`, `.footer__motto`).
- Cases: `.case-hero__meta` (`dd` e `a`), `.case-toc__link`, `.team-card__name`, `.cs-figure figcaption` e link, `.skill-card__body`, `.persona__role` (21 / 21 / 22,4px para 22,75px de line height), `.persona__meta dd`, `.persona__goal-card` (19,8 / 19,8 / 21,12px para 21,45px), `.brand-list li`, `.persona__quote` (`p` e `strong`), `.metric-desc` (com `strong` e `a`), `.case-section__results-legend`, `.small-note`, mais os comuns.
- Os `visually-hidden` dos cards clonados do ticker também mudam de tamanho, sem efeito visual.

**3. Medições (5 páginas, 390 / 1024 / 1280px)**
- Altura das páginas: `index` +82 / +8 / +1px, `about` +158 / +50 / +10px, `dotz` +300 / +375 / +64px, `sb-home-redesign` +278 / +173 / +39px, `cloud-cost-intelligence` +218 / +98 / +14px. Os valores de 390px batem com a previsão da v2.6.10.
- Elementos que ganham linha (390 / 1024 / 1280px): `index` 0 / 0 / 0; `about` 3 / 1 / 0; `dotz` 4 / 11 / 3; `sb-home-redesign` 4 / 6 / 1; `cloud-cost-intelligence` 4 / 2 / 3. São `.skill-card__body`, `figcaption`, `.metric-desc`, `.persona__goal-card`, `.brand-list li`, `.persona__quote p`, `.experience-item__highlight` e `.case-section__results-legend`. Nenhum elemento perde linha, exceto 1 link dentro do `.metric-desc` no `cloud-cost-intelligence` em 1024px, que só recompõe.
- Cards: `.skill-card` mais altos, por página e largura (soma, maior card): `about` +77 (26) / +29 (5) / +5 (1)px; `dotz` +78 (25) / +128 (32) / +6 (2)px; `sb-home-redesign` +189 (29) / +212 (30) / +59 (22)px; `cloud-cost-intelligence` +155 (26) / +108 (24) / +14 (1)px. `.testimonial-card` (index, 10 cards): +39 (5) / +39 (5) / +10 (1)px. `.persona__goal-card` (3): +11 / +29 / +3px.
- Corte, truncamento e overflow: nenhum elemento novo cortado nem com reticências, nenhuma barra horizontal (largura do documento igual à da janela em todas as 15 combinações).

**4. Divergências fluidas aceitas (item 2, fechado)**
- `--fs-body-xl` (`clamp(16px, 1.7vw, 19px)`, Figma 19px) e `--fs-h3` (`clamp(14px, 1.5vw, 16px)`, Figma 16px) **não foram alterados**. Documentados em `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` como divergências aceitas, com o motivo: `--fs-body-xl` fixo em 19px traria de volta o lead grande demais no celular, rejeitado para os heróis (v2.6.6); `--fs-h3` segue fluido por enquanto. Marcados como **revisáveis depois**, não como defeitos.

**5. Docs atualizados**
- `DESIGN.md`, `DESIGN-IMPLEMENTATION.md`, `hope-demo.html` e `design-system.html` (valor do token, tabelas, texto de tipografia). Versão 2.6.11 em todos.

**Débitos**
- ~~Decisão pendente (item 2)~~ e ~~tokens fluidos~~: fechados nesta versão como divergências documentadas.
- Pilha monoespaçada padrão do Tailwind no `css/output.css` (preflight de `code, kbd, samp, pre`), sem efeito visual. Aceito como débito.
- `.ds-sub` (títulos de subseção do `design-system.html`, uppercase, peso 600) é chrome da página, não um componente do Hope.

---

## v2.6.10 · 18 de novembro de 2026 · Escopo dos parágrafos dos cases, regras órfãs e ticker com movimento reduzido (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.9 para 2.6.10).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre correção e ajuste de valor sem mudar a estrutura. Nenhum token foi criado, removido ou renomeado, nenhuma classe usada por página foi removida, e a mudança de seletor do item 1 só deixa os componentes usarem o valor que a própria regra já declarava. O item 2 (`.skill-card__body` em 13px) **não foi feito**: aguarda decisão, ver abaixo.

**1. `:where(.case-section__body) p` (especificidade 0)**
- `components.css`: o seletor `.case-section__body p` virou `:where(.case-section__body) p`. Os parágrafos de texto sem classe seguem com `font-family`, `font-size` 16px, `--color-text-2` e `max-width: 100%`.
- Verificado com o estilo computado de todo `<p>`, antes e depois (5 páginas, 390 / 1024 / 1280px, 747 medições): **114 mudaram e nenhuma é parágrafo sem classe**. Lista exata:
  - `.skill-card__body` (13 no `sb-home-redesign` e 17 no `cloud-cost-intelligence`, 90 medições): 16px para 12px em 390 e 1024px e 12,8px em 1280px; line height 27,2px para 20,4px / 20,4px / 21,76px. Os cards ficam mais baixos.
  - `.persona__role` (dotz, 1): 16px para 12px / 12px / 12,8px; cor `--color-text-2` para `--color-text-3`; line height 28px para 21px / 21px / 22,4px.
  - `.case-lead__text` (6 por largura: 3 no dotz, 1 no sb-home-redesign, 2 no cloud-cost-intelligence): cor `--color-text-2` (61,61,69) para `--color-text-1` (13,13,15). Tamanho igual.
  - `.result-card__title` (cloud-cost-intelligence, 1): cor `--color-text-2` para `--color-text-1`; tamanho 16px para 14px / 15,36px / 16px (em 1280px não muda).
- Altura das páginas, 390 / 1024 / 1280px: `sb-home-redesign` -734 / -625 / -342px, `cloud-cost-intelligence` -434 / -327 / -190px, `dotz` -14px em 390px e -5px em 1280px, `about` sem mudança.

**2. `.skill-card__body` em 13px: pendente de decisão**
- O Figma é Body sm, 13px. O token existe, `--fs-body-sm`, mas é fluido: `clamp(12px, 1vw, 13px)`, então só chega a 13px acima de cerca de 1300px. Hoje o card renderiza 12px (390 e 1024px) e 12,8px (1280px). Para ter 13px em todo breakpoint há duas saídas, e a escolha muda mais que este seletor: (A) fixar 13px só no `.skill-card__body` (valor escrito na regra, sem token); (B) fixar `--fs-body-sm` em 13px, como foi feito com `--fs-body`, o que afeta todos os usos do token.
- Medido (card do `.skill-card__body`, 390 / 1024 / 1280px). A: 13px, line height 22,1px (1,7); `about` +80 / +15 / +3px de página; `sb-home-redesign` +132 / +90 / +31px; `cloud-cost-intelligence` +133 / +63 / +7px. B: o mesmo nos cards, mais todos os outros usos do `--fs-body-sm`: em 390px `index` +82px, `about` +158px, `dotz` +300px, `sb-home-redesign` +278px, `cloud-cost-intelligence` +218px (de 0 a 4 elementos ganham linha por página); em 1280px de +1 a +64px.

**3. Outros valores liberados pelo item 1 (relatório, sem alteração)**

| Elemento | Antes | Depois (390 / 1024 / 1280px) | Na escala do Figma? |
|----------|-------|------------------------------|---------------------|
| `.persona__role` | 16px, `--color-text-2` | 12 / 12 / 12,8px, `--color-text-3` | Não. Body sm é 13px: 1px, 1px e 0,2px abaixo. Vem do `--fs-body-sm` fluido |
| `.case-lead__text` cor | `--color-text-2` | `--color-text-1` | Cor, não tamanho. O tamanho segue 16 / 17,4 / 19px (`--fs-body-xl` fluido); só 19px (1280px) e 16px (390px, igual ao Body) caem na escala, 17,4px não |
| `.result-card__title` cor e tamanho | 16px, `--color-text-2` | 14 / 15,36 / 16px, `--color-text-1` | 16px sim (H3). 14px e 15,36px não: H3 é 16px. Vem do `--fs-h3` fluido |
| `.skill-card__body` (também liberado) | 16px | 12 / 12 / 12,8px | Não. Body sm é 13px |

**4. Regras `.about-split` removidas**
- Busca em HTML, JS, CSS e docs: nenhuma referência. Removidos de `layout.css`: `.about-split`, a variante de 768px, `.about-split__blocks` e `.about-split__block`, com o cabeçalho da seção. Sem efeito visual. O `.about-split` não existe mais em nenhum CSS.

**5. Ticker de depoimentos com `prefers-reduced-motion`**
- **A causa não era o `.logo-strip__track`**, como as versões 2.6.8 e 2.6.9 registraram. Com a faixa de logos escondida a largura do documento continuava 3725px. A causa é o `.testimonials-ticker`: com movimento reduzido a trilha não anima e fica sem `transform`. Os `<span class="visually-hidden">` dos cards clonados são `position: absolute`, e sem um ancestral posicionado ou transformado escapam do `overflow: hidden` do ticker. Com movimento normal o `transform` da trilha animada já os contém.
- Efeito real, medido em emulação de celular (390px): antes da correção o `header` ficava com 1560px de largura e o botão do menu (hambúrguer) em x=1148, fora da tela. Rolar com roda, teclado e toque não movia a página (a raiz usa `overflow-x: clip`), então o problema aparecia como layout largo demais, não como barra de rolagem.
- Correção: `position: relative` em `.testimonials-ticker` (`layout.css`, 1 linha).
- Verificado em `index` e `design-system.html`, 390 / 1024 / 1280px, com e sem movimento reduzido: largura do documento igual à da janela em todos os casos (antes 3725px em `index` com movimento reduzido); em 390px com movimento reduzido o `header` volta a 390px e o botão a x=338. Com movimento normal, 0 elementos com posição ou tamanho diferente, desconsiderando só o deslocamento horizontal das trilhas animadas.

**Débitos**
- ~~Escopo de `.case-section__body p`~~, ~~regras `.about-split`~~ e ~~ticker com movimento reduzido~~: resolvidos nesta versão.
- **Decisão pendente (item 2):** como chegar a 13px no `.skill-card__body`, opção A ou B acima. Relacionado: `--fs-body-sm` (12 a 13px), `--fs-h3` (14 a 16px) e `--fs-body-xl` (16 a 19px) são fluidos e o Figma usa o tamanho fixo (13, 16 e 19px). Fora da escala fora do desktop largo.
- Pilha monoespaçada padrão do Tailwind no `css/output.css` (preflight de `code, kbd, samp, pre`), sem efeito visual. Aceito como débito.
- `.ds-sub` (títulos de subseção do `design-system.html`, uppercase, peso 600) é chrome da página, não um componente do Hope.

---

## v2.6.9 · 18 de novembro de 2026 · Labels em Regular, título do time como Label caps e regras órfãs removidas (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.8 para 2.6.9).** Pela seção 3 do `GOVERNANCE.md`, PATCH cobre correção e ajuste de valor sem mudar a estrutura. Nenhum token, componente ou classe usada por alguma página foi criado, removido ou renomeado. As regras removidas no item 1 não eram usadas em nenhum HTML nem JS, então não quebram compatibilidade. O peso das labels (item 3) e o título do time (item 2) são ajustes de valor para alinhar ao Figma.

**1. Regras órfãs do `.about-split` removidas**
- Busca em todo HTML, JS, CSS e docs: nenhuma página nem script referencia qualquer classe `about-split`. Removidos de `layout.css`: `.about-split__quote-text` (itálico, contradizia "Itálico nunca"), `.about-split__quote::before` (aspa decorativa, com a variante dark) e `.about-split__attribution` (a atribuição da citação). O comentário da seção foi ajustado.
- Sem efeito visual (nenhum elemento usava as regras).
- Também sem uso, mantidas por não existirem só para a citação: `.about-split` (grid), `.about-split__blocks` e `.about-split__block`. Ver débitos.

**2. `.team-section__title` como Label caps**
- Seletor de `.team-section__title` para `.case-section__body .team-section__title` (0,2,0 contra 0,1,1 do `.case-section__body p`, sem `!important`) e `line-height: 1.4`. Usado só dentro de `.case-section__body`, nos 3 cases.
- Medido nos 3 cases, em 390, 1024 e 1280px (6 títulos por largura, resultado igual em todos): tamanho 16 para 11px, peso 400, line height 1,75 para 1,4, cor `--color-text-2` (rgb 61,61,69) para `--color-text-3` (rgb 95,95,110), contraste 10,76:1 para 6,27:1 (passa 4,5:1), altura 28 para 15,4px, 1 linha. Altura de cada página de case: -25px nas três larguras.

**3. Todas as labels uppercase em Regular (400)**
- `.case-phase-break__label` (era 700), `.case-card__eyebrow` (500) e `.header__status-badge` (600): declaração de peso removida, herdam 400. `.badge--draft` (500): `font-weight: 400` explícito, porque herdaria 500 do `.badge`. Tamanho, tracking e cor não mudaram. Conferido no navegador: todo elemento uppercase renderiza em 400, exceto `.ds-sub` (ver débitos).
- `.case-phase-break__label` nos 3 cases (8 rótulos: 3 no dotz, 3 no sb-home-redesign, 2 no cloud-cost-intelligence; mais 1 no `design-system.html`), 390 / 1024 / 1280px: largura do rótulo 137,8 para 134,6px no primeiro e 138,8 para 136,0 no mais largo; a régua ao lado ganha 3,2px (184,2 para 187,4 / 418,2 para 421,4 / 638,6 para 641,8px); altura 19,3px e 1 linha, sem mudança; linha inteira 91,3px, sem mudança; sem quebra; altura das páginas sem mudança; contraste 6,27:1, igual.
- Leitura como divisor: continua rótulo uppercase à esquerda, régua de 1px preenchendo a linha e 64px de respiro acima. O rótulo fica um pouco mais leve e quieto, na mesma cor, tamanho e posição. A hierarquia depende da posição, da régua e do espaço, não do peso, então não há perda de função. Nada nas páginas depende do negrito para contraste (a cor não mudou).
- `.case-card__eyebrow` e `.badge--draft` só aparecem no `design-system.html`. `.header__status-badge` está com `display: none` nas páginas, sem mudança visível.
- **Labels são Regular no Hope e não existe variante bold de label.** Registrado em `DESIGN.md` e `DESIGN-IMPLEMENTATION.md`, e na descrição de tipografia do `design-system.html` e da demo.

**Verificação:** 5 páginas, 390 / 1024 / 1280px. Sem erro de console, sem clipping nem truncamento novos, nenhum elemento ganha ou perde linha. As únicas mudanças de altura são as -25px por título do item 2.

**Débitos que seguem abertos**
- ~~**Escopo de `.case-section__body p` (achado, sem alteração).** A regra (0,1,1) força `font-size`, `color`, `font-family` e `max-width: 100%` em todo `<p>` dentro de `.case-section__body`. Os parágrafos de texto sem classe dependem disso e é intencional. Mas ela também vence componentes com regra própria de uma classe (0,1,0). Hoje contra o valor da regra própria, em 1280px: `.skill-card__body` (sb-home-redesign 13, cloud-cost-intelligence 17) 16px contra 12,8px (12px em 390px); `.persona__role` (dotz) 16px e `--color-text-2` contra 12,8px e `--color-text-3`; `.case-lead__text` (6 no total) cor `--color-text-2` contra `--color-text-1`; `.result-card__title` (cloud) cor `--color-text-2` contra `--color-text-1` (e 16px contra 14px em 390px). Não são vencidos, porque a regra própria é mais específica ou usa `!important`: `.metric-desc`, `.case-section__results-legend`, `.small-note`, `.persona .persona__section p` e `.team-section__title` (corrigido no item 2). Trocar por `.case-section__body > p` **não** serve: os parágrafos aninhados (a maior parte do texto) perderiam `--color-text-2` (viram `--color-text-1`) e `max-width: 100%` (viram 70ch). Recomendado: `:where(.case-section__body) p`, que mantém o escopo com especificidade 0 e deixa cada componente usar o próprio valor. Simulado, só mudam os componentes citados, e os parágrafos comuns ficam iguais: altura das páginas 1280 / 390px, dotz -5 / -14px, sb-home-redesign -342 / -734px, cloud-cost-intelligence -190 / -434px, `about` sem mudança.~~ Resolvido em 18 de novembro de 2026 (v2.6.10): `:where(.case-section__body) p`.
- ~~`.about-split`, `.about-split__blocks` e `.about-split__block` seguem em `layout.css` sem nenhum uso nas páginas. Decidir se saem.~~ Resolvido em 18 de novembro de 2026 (v2.6.10): regras removidas.
- `.ds-sub` (títulos de subseção do próprio `design-system.html`, uppercase, peso 600) é chrome da página, não um componente do Hope, e não foi alterado.
- Pilha monoespaçada padrão do Tailwind no `css/output.css` (preflight de `code, kbd, samp, pre`), sem efeito visual.
- ~~Com `prefers-reduced-motion`, o `.logo-strip__track` do `index` vaza para o lado e cria rolagem horizontal. Já acontecia antes e não depende destas mudanças. Sem movimento reduzido não há overflow.~~ Resolvido em 18 de novembro de 2026 (v2.6.10): a causa era o `.testimonials-ticker`; `position: relative`.

---

## v2.6.8 · 18 de novembro de 2026 · Body fixo em 16px, headline do about no H1 e line height dos parágrafos (docs e código, PATCH)

**Versão escolhida: PATCH (2.6.7 para 2.6.8).** A convenção do `GOVERNANCE.md` (seção 3) define PATCH como ajuste de valor sem mudar a estrutura. Nenhum token foi criado, removido ou renomeado, e o papel de cada um segue igual. MINOR é para componente, família de tokens ou cor nova, e MAJOR para quebra de compatibilidade. O item 2 muda o tamanho do texto de todas as páginas em celular e tablet (14 para 16px), o que é visível, mas continua sendo um ajuste de valor do `--fs-body`, como as mudanças de tamanho das versões 2.6.4 e 2.6.6. Quem preferir contar o impacto visual como mudança funcional pode tratar como 2.7.0.

**1. `.about-bridge__headline` no H1**
- `font-size` de `clamp(24px, 3.5vw, 36px)` para `var(--fs-h1)`, tracking de -0,02em para -0,01em, line height 1,2 (já era). Só no `index`.
- Medido: 390px 24 para 26px, altura 55,9 para 60,5px (4,6px mais alto); 1024px 35,84 para 32px, 83,4 para 74,5px; 1280px 36 para 32px, 83,8 para 74,5px. Sempre 2 linhas, sem overflow. Altura da página `index`: +4px, -9px e -10px.

**2. `--fs-body` fixo em 16px**
- `tokens.css`: de `clamp(14px, 1.2vw, 16px)` para `16px`. Nenhum outro token mudou. O texto de corpo sobe 2px em 390 e 1024px (14 para 16) e 0,64px em 1280px (15,36 para 16).

| Página | 390px | 1024px | 1280px |
|--------|-------|--------|--------|
| `index` | +301px (5,0%), 21 elementos ganham linha | +150px (2,2%), 22 | +52px (0,8%), 10 |
| `about` | +369px (6,3%), 7 | +82px (1,9%), 0 | +72px (1,7%), 3 |
| `dotz` | +1158px (6,3%), 24 | +566px (3,4%), 10 | +182px (1,0%), 1 |
| `sb-home-redesign` | +1721px (10,8%), 33 | +1118px (8,3%), 27 | +239px (1,7%), 0 |
| `cloud-cost-intelligence` | +1686px (8,8%), 35 | +943px (5,7%), 21 | +265px (1,5%), 2 |

- Elementos que ganham linha em 390px: parágrafos sem classe (64), `strong` (15), `.skill-card__body` (12), `.testimonial-card__quote` (10), `.text-highlight` (7), `.case-section__subtitle` (4), `.skill-card__title` (4), `.case-card__lead` (2), `.about-bridge__body` (1) e `.hero__body` (1). Elementos aninhados (`strong`, `.text-highlight`) contam à parte do parágrafo. Alguns elementos também perdem linha (por exemplo 4 em 390px no `index` e 8 em 1280px no `dotz`), por causa de quebras diferentes.
- Conferido sem quebra: nenhum elemento passou a cortar conteúdo, truncar texto ou vazar uma linha `nowrap`. A altura do header não mudou. O menu mobile (390px) fica com links de 16px e 52px de altura (eram 14px e 48,5px) e o painel cresce 17,5px no `index` e no `about` e 14px nos cases, sem cortar. Cards (`.case-card`, `.skill-card`, `.testimonial-card`, `.persona`) conferidos nas capturas. Nenhuma regra precisou de ajuste.
- Overflow horizontal: nenhum, com ou sem a mudança, com movimento normal.

**3. Line height de `.case-section__body p`**
- A regra definia `line-height: 1.75`, o que sobrescrevia o valor próprio dos componentes dentro das seções dos cases. A declaração foi removida. Os parágrafos comuns continuam em 1,75 (herdado do `body`; o Body do Figma é 175%) e os componentes voltam ao seu: `.case-lead__text` 1,75 para 1,7 (Body xl), `.skill-card__body` e `.small-note` 1,75 para 1,7, `.result-card__title` 1,75 para 1,4. Ficou 1,75 nos parágrafos, e não 1,7, porque o Body do Figma é 1,75; o 1,7 é do Body xl.
- Altura das páginas dos cases: 390px dotz -11px, sb-home-redesign -58px, cloud-cost-intelligence -59px; 1024px -7, -46 e -39px; 1280px -8, -32 e -31px. `index` e `about` sem mudança. Nenhum elemento mudou de número de linhas.

**Débitos que seguem abertos**
- ~~**A discutir:** peso das labels uppercase (500, 600 e 700 em alguns rótulos). Ver a entrada v2.6.7.~~ Resolvido em 18 de novembro de 2026 (v2.6.9): todas as labels uppercase em Regular (400).
- ~~`.about-split__quote-text`: regra órfã (sem uso nas páginas), itálico. Decisão pendente, provavelmente remover.~~ Resolvido em 18 de novembro de 2026 (v2.6.9): regras órfãs removidas.
- ~~`.team-section__title` renderiza em 16px (era 15,36px antes da v2.6.8), e não nos 11px de Label caps, porque `.case-section__body p` (especificidade 0,1,1) vence `.team-section__title` (0,1,0) em tamanho e cor (vira `--color-text-2`, e não `--color-text-3`). Usado nos 3 cases ("Impact", "Involved teams", "Team Composition"). Sem o override seria 11px, `--color-text-3` (contraste 6,27:1 contra 10,76:1 hoje) e 8,5px mais baixo por título, com line height 1,75 (o Label caps do Figma é 1,4). A mesma regra força o tamanho de outros componentes dentro das seções dos cases: o `.skill-card__body` renderiza em 16px lá e em 12,8px no `about`.~~ Resolvido em 18 de novembro de 2026 (v2.6.9): Label caps de 11px.
- Pilha monoespaçada padrão do Tailwind no `css/output.css` (preflight de `code, kbd, samp, pre`), sem efeito visual.
- ~~Com `prefers-reduced-motion`, o `.logo-strip__track` do `index` vaza para o lado e cria rolagem horizontal (3725px de largura de rolagem). Já acontecia antes desta versão e não depende dela. Sem movimento reduzido não há overflow.~~ Resolvido em 18 de novembro de 2026 (v2.6.10): a causa era o `.testimonials-ticker`; `position: relative`.

---

## v2.6.7 · 18 de novembro de 2026 · Mapeamento do lead dos cases e rebuild do output.css (docs e código, PATCH)

**`.case-lead__text` é o Body xl do Figma**
- O Figma define o Body xl (`size/lead`, 19px) com tracking -1%. O `.case-lead__text` já tinha `letter-spacing: -0.01em`, então não houve mudança de CSS nem visual. `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` v2.6.7 registram o mapeamento e que o peso 500 é válido (o Body do Figma tem Regular, Medium, SemiBold e Bold). O `--fs-body-xl` passa a ter tracking -0,01em na tabela, e `hope-demo.html` e `design-system.html` mostram isso. Nas notas anteriores o mesmo estilo aparecia como Body lg.
- Medido: tamanho 16 / 17,4 / 19px em 390 / 1024 / 1280px, peso 500, tracking -0,01em. O line height renderiza 1,75 na maioria dos parágrafos (a regra `.case-section__body p` é mais específica que o 1,7 do `.case-lead__text`), contra 1,7 do Figma. Não foi alterado (ver débitos).

**`css/output.css` reconstruído (`npm run build:css`)**
- Diferença: 26 linhas a mais, todas novas. Um token de tema (`--shadow-md`) e 8 utilitários: `.flex-1`, `.rounded`, `.text-center`, `.text-left`, `.text-right`, `.italic`, `.overline`, `.ease-linear`.
- De onde vêm: o Tailwind v4 também varre os outros arquivos do projeto (por exemplo os exemplos de CSS do `DESIGN-IMPLEMENTATION.md`), não só `index.html` e `about.html`. Nenhuma página nem script usa essas classes, e o CSS do site não as define.
- Verificado em 7 páginas, 390px e 1280px, com e sem o rebuild: estilo computado e caixa de todos os elementos idênticos (0 diferenças). Para confirmar que o teste enxerga a mudança, uma classe de teste recebe `border-radius`, `text-align`, `font-style` e `flex-grow` só com o arquivo novo.
- A pilha monoespaçada padrão do Tailwind **continua** no arquivo (3 linhas, no tema e no preflight de `code, kbd, samp, pre`). O rebuild não a remove, e mesmo com `--font-mono` e `--default-mono-font-family` redefinidos em `@theme` o preflight mantém o valor de reserva escrito (fica sem efeito, porque a variável existe). Nenhuma página renderiza fonte mono. Fica registrado como débito.

**Débitos (só relatório, sem alteração)**
- ~~**A discutir:** peso das labels uppercase. Em uso: 400 na maioria (overlines, `dt`, números de seção, rótulos do `persona`), 500 no `.case-card__eyebrow` (só no `design-system.html`) e no `.badge--draft` (12,8px), 600 no `.header__status-badge` (10px, oculto) e 700 no `.case-phase-break__label` (nos 3 cases, 9 rótulos), o único em negrito em páginas de produção. `.team-section__title` renderiza em 15,36px (uppercase com 0,12em), não 11px, por causa de uma regra mais específica.~~ Resolvido em 18 de novembro de 2026 (v2.6.9): todas as labels uppercase em Regular (400).
- ~~**`--fs-body` fluido contra o Body fixo de 16px do Figma.** Hoje `clamp(14px, 1.2vw, 16px)`: 14px até cerca de 1167px e 16px só a partir de cerca de 1333px. Fixar em 16px aumenta a página em 5 a 11% de altura em 390px e faz até 35 elementos por página ganharem linha. Sem overflow horizontal. Medições completas no relatório desta entrega.~~ Resolvido em 18 de novembro de 2026 (v2.6.8): `--fs-body` fixo em 16px.
- ~~`.about-bridge__headline` (só no `index`): 36 / 24px, tracking -0,02em. Como `--fs-h1` (32 / 26px, 1,2, -0,01em) ficaria com as mesmas 2 linhas em 390, 1024 e 1280px, sem overflow. A altura muda de 55,9 para 60,5px em 390px (4,6px mais alto, porque 24 vira 26px) e de 83,5 / 83,8 para 74,5px em 1024 / 1280px (cerca de 9px mais baixo).~~ Resolvido em 18 de novembro de 2026 (v2.6.8): mapeado para `--fs-h1`.
- ~~`.about-split__quote-text` (sem uso nas páginas): 18 a 26px, peso 400, **itálico**, line height 1,55, tracking -0,01em. O itálico contradiz a regra "Itálico nunca" dos docs.~~ Resolvido em 18 de novembro de 2026 (v2.6.9): regras órfãs removidas.
- ~~`.case-lead__text`: line height renderizado 1,75 contra 1,7 do Figma (ver acima).~~ Resolvido em 18 de novembro de 2026 (v2.6.8): `.case-section__body p` não define mais line height.

---

## v2.6.6 · 18 de novembro de 2026 · Hero e subtítulo dos cases em Body, não em Body lg (docs e código, PATCH)

Decisão de 18/11/2026: o lead de 19px (`--fs-body-xl`) ficou grande demais no hero. `.hero__body` e `.case-hero__subtitle` passam de `--fs-body-xl` para `--fs-body`, com line height 1,75 (era 1,7). **Essas duas regras usam Body, não Body lg, de propósito.** O `--fs-body` não foi alterado: `clamp(14px, 1.2vw, 16px)`, fluido, mínimo 14px (até cerca de 1167px de largura) e máximo 16px (a partir de cerca de 1333px). Em 1280px renderiza 15,36px. O `--fs-body-xl` continua existindo e vale para o lead dos cases (`.case-lead__text`). Isso substitui a migração da v2.6.5 para essas duas regras.

**Antes (v2.6.5, `--fs-body-xl`) e depois (`--fs-body`): tamanho e número de linhas**

| Página | 390px | 1024px | 1280px |
|--------|-------|--------|--------|
| `index` (2 parágrafos do hero) | 16 para 14px, 2L e 2L, igual | 17,4 para 14px, 1L e 1L, igual | 19 para 15,4px: **1º parágrafo 2L para 1L**, 2º igual (1L) |
| `about` (3 parágrafos) | 16 para 14px: 5L e 5L iguais, **3º 3L para 2L** | 17,4 para 14px: **1º e 2º 3L para 2L**, 3º igual (1L) | 19 para 15,4px: 3L e 3L iguais, **3º 2L para 1L** |
| `dotz` (subtítulo) | 16 para 14px, 4L, igual | 17,4 para 14px, 2L, igual | 19 para 15,4px, 2L, igual |
| `sb-home-redesign` (subtítulo) | 16 para 14px, 4L, igual | 17,4 para 14px, 2L, igual | 19 para 15,4px, 2L, igual |
| `cloud-cost-intelligence` (subtítulo) | 16 para 14px, 3L, igual | 17,4 para 14px, 2L, igual | 19 para 15,4px, 2L, igual |

- Tamanho renderizado agora: 14px em 390px e em 1024px, 15,36px em 1280px, com line height 1,75. Em relação ao original (antes da v2.6.5, `--fs-body-lg`) fica 1px menor em 390px e 1024px (15 para 14px) e 1,64px menor em 1280px (17 para 15,36px).
- Linhas: 5 parágrafos perdem uma linha (index e `about`) e nenhum ganha. Sem overflow horizontal, sem erros de console, sem mudança de cor.

**Docs:** `DESIGN.md`, `DESIGN-IMPLEMENTATION.md`, `hope-demo.html` e `design-system.html` v2.6.6: `body-xl` volta a ser só o lead dos cases; `body` registra que o hero e o subtítulo dos cases usam Body de propósito. No `design-system.html`, a amostra do `--fs-body` passou de line height 1,65 para 1,75 (Figma Body).

**Débitos:** sem mudança. Segue aberto, "a discutir", o peso das labels uppercase.

---

## v2.6.5 · 18 de novembro de 2026 · Lead de 19px no hero e nos cases, `--fs-body-lg` removido (docs e código, PATCH)

Decisão de 18/11/2026 (opção A): `.hero__body` e `.case-hero__subtitle` passam de `--fs-body-lg` para `--fs-body-xl`, o lead de 19px do Figma (Body lg, `size/lead`), com o mesmo line height 1,7 e o mesmo comportamento fluido do token (`clamp(16px, 1.7vw, 19px)`). O `--fs-body-lg` (17px no desktop) foi removido de `tokens.css`, porque o Figma não tem esse tamanho. Era usado só por essas duas regras.

**Antes e depois (tamanho e número de linhas)**

| Página | 390px | 1024px | 1280px |
|--------|-------|--------|--------|
| `index` (2 parágrafos do hero) | 15 para 16px, 2L e 2L, igual | 15 para 17,4px, 1L e 1L, igual | 17 para 19px: **1º parágrafo 1L para 2L**, 2º igual (1L) |
| `about` (3 parágrafos) | 15 para 16px, 5L, 5L e 3L, igual | 15 para 17,4px: **1º 2L para 3L, 2º 2L para 3L**, 3º igual (1L) | 17 para 19px, 3L, 3L e 2L, igual |
| `dotz` (subtítulo) | 15 para 16px, 4L, igual | 15 para 17,4px, 2L, igual | 17 para 19px, 2L, igual |
| `sb-home-redesign` (subtítulo) | 15 para 16px, 4L, igual | 15 para 17,4px, 2L, igual | 17 para 19px, 2L, igual |
| `cloud-cost-intelligence` (subtítulo) | 15 para 16px, 3L, igual | 15 para 17,4px, 2L, igual | 17 para 19px, 2L, igual |

- Linhas novas: 3 parágrafos no total (índice a 1280px e `about` a 1024px). Sem overflow horizontal, sem erros de console, sem mudança de cor nem de line height.
- Em 390px o aumento é de 1px (15 para 16px) e nenhuma página muda de número de linhas.

**Docs**
- `DESIGN.md`, `DESIGN-IMPLEMENTATION.md` e `hope-demo.html` v2.6.5: `body-lg` removido do YAML, das tabelas e do bloco `clamp`; `body-xl` descrito como o lead (Body lg do Figma) usado no hero, no subtítulo dos cases e no lead dos cases. A demo não tinha mais o token e não resolvia `--fs-body-lg`, então a linha foi removida. `design-system.html` ganhou a linha do `--fs-body-xl`.

**Débitos:** o item "em decisão" (`--fs-body-lg`) está fechado. Segue aberto, "a discutir", o peso das labels uppercase.

---

## v2.6.4 · 18 de novembro de 2026 · H3 Bold, Body xs, label fixo e títulos no estilo do Figma (docs e código, PATCH)

Decisões de 18/11/2026: seguir o Figma Foundation nos quatro itens abaixo. O peso das labels uppercase (eyebrow 500, phase break 700, status badge 600) ficou fora do escopo e segue em aberto, "a discutir". O item 2 (`--fs-body-lg`) estava em decisão e foi resolvido na v2.6.5.

**1. H3 em Bold**
- `.text-h3` (`reset.css`) e `.case-section__subtitle` (o `<h3>` de 16px usado nos cases) de 600 para 700. `.persona__name`, `.result-card__title` e `.skill-card__title` já eram 700.
- Visual: `.text-h3` não é usado em nenhuma página. `.case-section__subtitle` (34 elementos nos 3 cases) fica mais pesado. Em 390px, um título quebra em 2 linhas em vez de 1: "Restricted access to the people I was designing for" (cloud-cost-intelligence).

**3. `--fs-body-xs` e `--fs-label` fixos em 11px**
- `tokens.css`: novo `--fs-body-xs: 11px`. `--fs-label` passou de `clamp(10px, 1vw, 11px)` para `11px`.
- Visual: em 390px, todo texto que usava `--fs-label` vai de 10px para 11px (entre 1000 e 1100px de largura também sobe, de forma gradual). Afeta os overlines, `dt` dos metadados, `.case-phase-break__label`, `.case-section__number`, `.footer__copy`, `.persona__*` e as páginas do próprio design system. Em 1280px não muda nada. Nenhum texto ganhou linha em 390px nem 1280px.
- `.header__status-badge` mantém 10px fixo (não usa o token, e não aparece nas páginas).

**4. Tracking e line height dos títulos pelo estilo do Figma**

| Regra | Tamanho 1280 / 390 | Estilo do Figma | Antes (lh, tracking) | Depois (lh, tracking) |
|-------|--------------------|-----------------|----------------------|-----------------------|
| `.footer__heading` | 32 / 26px | H1 | 1,15 e -0,02em | 1,2 e -0,01em |
| `.case-hero__title` | 32 / 26px | H1 | 1,2 e -0,02em | 1,2 e -0,01em |
| `.case-callout__text` | 32 / 26px | H1 | 1,25 e -0,02em | 1,2 e -0,01em |
| `.case-card__title` | 22 / 18px | H2 | 1,2 e -0,01em | 1,3 e -0,01em |
| `.case-card--glass .case-card__title` | 22 / 18px | H2 | 1,2 e -0,02em | 1,3 e -0,01em |
| `.case-section__title` | 22 / 18px | H2 | 1,25 e -0,01em | 1,3 e -0,01em |
| `.case-section__subtitle` | 15,4 / 14px | H3 | 1,5 e 0 | 1,4 e 0 |
| `.persona__name` | 16 / 14px | H3 | 1,3 e 0 | 1,4 e 0 |
| `.result-card__title` | 16 / 14px | H3 | 1,3 e 0 | 1,4 e 0 |
| `.skill-card--metric .metric-value` | 22 / 18px | Metric | 1,1 | 1,4 |

- Altura por linha (1280px): `.footer__heading` +1,6px, `.case-section__title` +1,1px, `.case-card__title` +2,2px, `.case-callout__text` -1,6px, `.case-section__subtitle` -1,5px. Tracking de -0,02em para -0,01em deixa cada letra 0,32px (H1) ou 0,22px (H2) mais larga.
- Sem mapeamento claro, mantidos: `.about-bridge__headline` (36px no desktop, entre H1 e Display), `.about-split__quote-text` (citação em itálico) e `.case-lead__text` (Body lg com -0,01em; o Figma não define tracking para Body lg).

**Verificação (Chrome, 7 páginas, 390px e 1280px)**
- Sem erros de console, sem overflow horizontal. Nenhuma cor nem fundo mudou (contraste igual).
- Única linha nova: o título de cloud-cost-intelligence citado no item 1, em 390px.

**Docs**
- `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` v2.6.4: H3 Bold já refletia o Figma; tokens `--fs-body-xs` e `--fs-label` fixos, regra de títulos por estilo, exemplos de CSS com os novos line height e tracking. `hope-demo.html` e `design-system.html` mostram `--fs-body-xs` e o label fixo.

---

## v2.6.3 · 18 de novembro de 2026 · Escala tipográfica alinhada ao Figma (docs e código, PATCH)

Decisão de 18/11/2026: a escala tipográfica segue os estilos de texto do Figma Foundation em todo lugar. Display 52px/110%/-2%, H1 32px/120%/-1%, H2 22px/130%/-1%, H3 16px/140%/0 Bold, Body 16px/175%, Body lg (`size/lead`) 19px/170%, Body sm 13px/160%, Body xs 11px/160%, Label caps 11px/140%/12% uppercase Regular, Metric 22px Bold 140% no tamanho `size/h2`.

**Conferido no código, sem mudança**
- Máximos dos tokens: `--fs-display` 52px, `--fs-h1` 32px, `--fs-h2` 22px, `--fs-h3` 16px, `--fs-body` 16px, `--fs-body-sm` 13px, `--fs-body-xl` 19px, `--fs-label` 11px. Display com line height 1,1 e tracking -0,02em, como no Figma.
- Metric: `.metric__value` já usava `--fs-h2`, peso 700 e line height 1,4. Não existe `--fs-metric` e não foi criado.
- `.text-label` (`reset.css`) já era 11px, peso 400, line height 1,4 e 0,12em. É a classe compartilhada de label caps; não foi criada outra.

**Docs**
- `DESIGN.md` v2.6.3: display 3,5rem para 3,25rem (52px), H2 1,5rem para 1,375rem (22px), H3 em Bold, label-caps 500/0,08em para 400/0,12em, metric 1,625rem/line height 1,0 para 1,375rem/1,4 no tamanho do H2, Body xs adicionado, `body-lg` com line height 1,7 (como no CSS), tabela com os estilos de texto do Figma.
- `DESIGN-IMPLEMENTATION.md` v2.6.3: tabela e bloco `clamp` iguais ao `tokens.css` (display 36 a 52px, H2 18 a 22px), `--fs-metric` removido, `.text-label` e `.text-metric` corrigidos, CSS de exemplo das labels uppercase em 0,12em.
- `hope-demo.html` e `design-system.html` mostram os valores corrigidos. A demo usa as classes reais `.text-label` e `.metric__value`.

**Código (só tracking, para 0,12em)**
- 0,1em para 0,12em: `.case-card__eyebrow`, `.persona__meta dt`, `.case-hero__meta dt`, `.case-callout__attribution`, `.about-split__attribution`.
- 0,14em para 0,12em: `.case-phase-break__label` (fica mais apertado).
- 0,08em para 0,12em: `.badge--draft`.
- 0,05em para 0,12em: `.header__status-badge`, em commit separado. No `components.css` ele tem `display: none`, então não aparece nas páginas; só muda o trecho de CSS mostrado em `design-system.html`.
- Já estavam em 0,12em e não mudaram: `.text-label`, `.section__overline`, `.hero__overline`, `.case-hero__overline`, `.about-block__label`, `.case-toc__label`, `.team-section__title`, `.logo-strip__label`, `.case-section__number`, `.persona__section-title`, `.persona__quotes-label`, `.cs-figure--slot`.

**Débitos abertos (diferenças de código contra o Figma, aguardam decisão)**
- ~~`.text-h3` (`reset.css`) usa peso 600. O Figma é Bold. Os docs já dizem 700.~~ Resolvido em 18 de novembro de 2026 (v2.6.4): peso 700.
- ~~`--fs-body-lg` (15 a 17px, usado em `.hero__body` e `.case-hero__subtitle`) não existe no Figma. O Body lg do Figma (19px) é o `--fs-body-xl` do código. Decidir: manter, renomear ou migrar os dois usos.~~ Resolvido em 18 de novembro de 2026 (v2.6.5): migrado para `--fs-body-xl` e removido.
- ~~Body xs (11px, 160%) não tem token `--fs-*`. `--fs-label` vai de 10 a 11px, e o Figma é fixo em 11px.~~ Resolvido em 18 de novembro de 2026 (v2.6.4): `--fs-body-xs` e `--fs-label` em 11px fixo.
- ~~Tracking de títulos: `.footer__heading`, `.case-hero__title` e `.case-callout__text` (tamanho H1) e `.case-card--glass .case-card__title` (tamanho H2) usam -0,02em. O Figma é -1% (-0,01em).~~ Resolvido em 18 de novembro de 2026 (v2.6.4), com 3 regras fora do mapeamento (ver v2.6.4).
- ~~Line height de títulos: `.footer__heading` 1,15 e `.case-callout__text` 1,25 (H1 do Figma é 1,2); `.case-card__title` 1,2, `.case-section__title` 1,25 e `.skill-card--metric .metric-value` 1,1 (H2 do Figma é 1,3; Metric é 1,4).~~ Resolvido em 18 de novembro de 2026 (v2.6.4).
- ~~**A discutir (fora do escopo da v2.6.4):** peso das labels uppercase: `.case-card__eyebrow` 500, `.case-phase-break__label` 700 e `.header__status-badge` 600 em 10px. O Label caps do Figma é Regular.~~ Resolvido em 18 de novembro de 2026 (v2.6.9): todas as labels uppercase em Regular (400).
- Fora do padrão label caps por não serem uppercase, mantidos: `.experience-item__dates` (0,08em), `.footer__copy` (0,06em) e `.experience-item__logo-mono` (0,05em).

---

## v2.6.2 · 18 de novembro de 2026 · Badge Warning como alias do Solar (docs, PATCH)

- Decisão de 18/11/2026: o `.badge--warning` segue o badge Solar exatamente, com os mesmos tokens (`Accent/Secondary`: `--color-bg-accent-secondary` e `--color-text-accent-secondary`, sem borda). Não há token novo.
- `DESIGN.md` v2.6.2: `badge-warning` no YAML aponta para Aurora e Crepúsculo, como o `badge-solar`; texto sobre os badges escurecidos sem o #6B3F0A; seção Badges explica o alias.
- `DESIGN-IMPLEMENTATION.md` v2.6.2: `.badge--warning` agrupado com `.badge--solar` (alias, só na documentação), no lugar dos tons de laranja (#FAEDD8, #6B3F0A, #E8B775). O bloco de `.badge--solar` passou a espelhar o `components.css` (tokens, sem borda).
- Sem mudança em `css/`: nenhuma página do site usa `.badge--warning`, então a classe não foi criada no CSS.
- `hope-demo.html` regenerado em 18/11/2026 como demo derivada do v2.6.2: liga os `css/tokens.css`, `css/reset.css` e `css/components.css` reais, usa só Plus Jakarta Sans (fonte local de `fonts/`) e lê os valores dos tokens ao carregar. Mostra primitivos, status, o conjunto Warning na família Solar, Scrim e Scrim Strong, a escala tipográfica e só os componentes que existem no CSS (Button, Badge com o alias Warning, Banner, ícones, cards, Lightbox). O que não tem CSS (Alert, Input, Badge error, info e lua e outros) está listado em "Figma only". Só tema claro, sem alternador de tema.

---

## v2.6.1 · novembro de 2026 · Correção de texto sobre Case Callout e Lightbox (docs, PATCH)

- `GOVERNANCE.md` v1.4.1 (seção 12.6) e `PATTERNS.md` v1.1.1: a frase que dizia que Case Callout e Lightbox foram removidos do Figma foi corrigida. Decisão de 13 de novembro de 2026: os dois foram recriados porque o site os usa. Case Callout em Hope DS | Portfolio Components; Lightbox em Hope DS | Core Components, página `└ Lightbox`, com o token Scrim Strong. O Highlight Card legacy segue removido.
- Sem mudança em código nem em tokens.

---

## v2.6 · 13 de novembro de 2026 · Warning na família Solar e Scrim Strong (Figma, código e docs)

Espelhamento no código e nos docs das mudanças do Figma Foundation de 13/11/2026 (MINOR).

**Figma (Hope DS | Foundation)**
- Warning passa para a família Solar. Light: `Background/Warning/Default` Solar #F5C842, `Background/Warning/Soft` Aurora #FEF8E0, `Text/Warning/Secondary` Dusk #8B6914, `Border/Warning/Default` Amber #C49A1F, `Text/Warning/On Warning` Ink. Dark: Default Solar, Soft `Night/aurora-soft` #2A2618, texto Solar, borda Amber.
- O laranja #C47A1F fica só como primitivo `Functional/warning` (cor de status da marca), não é mais a cor do componente Warning.
- Trade-off aceito: a borda Amber dá cerca de 2,5:1 sobre Aurora, abaixo de 3:1. A borda é decorativa.
- Novo token `Background/Utilities/Scrim Strong`: #0D0D0F a 88%, igual em light e dark. O Scrim existente segue em 50% (light) e 65% (dark).
- Choque do Trovão (senshi de atenção) passa de #E89A3D para Solar #F5C842. Os nomes poéticos são narrativa de marca, não nomes de token.
- Estilos `Label/label-caps` e `Metric/metric` migram de Geist para Plus Jakarta Sans (Display, H1, H2, H3 e body-sm já tinham migrado).

**Código (`css/`)**
- `tokens.css`: `--color-bg-warning` Solar, `--color-bg-warning-soft` Aurora, `--color-text-warning` Dusk, `--color-border-warning` Amber; no dark, `--color-bg-warning-soft` passa a `--color-night-aurora-soft` e `--color-text-warning` a Solar. `--color-warning` e `--color-warning-deep` ficam como primitivos.
- `tokens.css`: novo `--color-bg-scrim-strong` (rgba(13, 13, 15, 0.88)).
- `components.css`: `.lightbox__backdrop` usa `--color-bg-scrim-strong` no lugar de `rgba(13, 13, 15, 0.88)` escrito à mão. Era o único uso desse valor.
- Sem mudança visual no site: nenhum componente consome os tokens de Warning (só `.icon--warning`, sem uso nas páginas), e o `.banner--wip` já usava Aurora, Dusk e Amber. O Lightbox fica visualmente igual.
- Conferido, sem mudança: nenhum Geist, Space Mono ou `--font-mono` nos CSS escritos à mão; Rampa Night (800 a 300) e Functional/derivadas já batiam com o Figma.

**Documentação**
- `DESIGN.md` e `DESIGN-IMPLEMENTATION.md` v2.6: YAML e CSS de Warning e scrim, rampa Night completa no YAML, seção "Figma sync v2.6", Choque do Trovão igual ao Solar.
- Regra de uso do Solar reescrita (decidida em 13/11/2026): acento da marca e do logo, e também permitido em elementos Warning, no Banner e no Solar Badge. Substitui "Solar só na marca/logo".
- Contraste na família Solar documentado: Tinta sobre Solar 12,2:1 (o texto anterior dizia 11,5:1), Crepúsculo sobre Aurora 4,78:1, Crepúsculo sobre Solar 3,2:1 (não usar como texto).

**Débitos que seguem abertos**
- ~~Lightbox usa Neutral/ink a 88% e não o token Scrim.~~ Resolvido nesta versão com `Scrim Strong`.
- ~~O `badge-warning` do `DESIGN.md` e o `.badge--warning` do `DESIGN-IMPLEMENTATION.md` seguem em tons de laranja (#FAEDD8, #6B3F0A, #E8B775). Não há CSS equivalente no site. Decidir se o Badge Warning também vai para a família Solar.~~ Resolvido em 18 de novembro de 2026 (v2.6.2): alias do Badge Solar.
- Scrim escuro: o `tokens.css` usa rgba(0, 0, 0, 0.65) (como o CHANGELOG v2.2). Confirmar no Figma se o valor é esse ou #0D0D0F a 65%.
- `.banner--wip` no dark usa `--color-daybreak` como texto; o novo `--color-text-warning` no dark é Solar. Migrar o Banner para os tokens de Warning muda essa cor no dark.
- `--fs-metric` está documentado no `DESIGN-IMPLEMENTATION.md` mas não existe em `tokens.css` (nenhum CSS o usa).
- `css/output.css` (gerado pelo Tailwind) traz a pilha monoespaçada padrão do Tailwind no preflight de `code, kbd, samp, pre`. Nenhuma página a usa (as classes do site definem `--font-body`), e o arquivo está defasado em relação a `tailwind.css`, então não foi regenerado.
- ~~`design-organization/hope-demo.html` segue com Instrument Serif, Space Mono e o laranja como Choque do Trovão (demo da v1, fora do escopo).~~ Resolvido em 18 de novembro de 2026 (v2.6.2): demo regenerada.

---

## v2.5 (Figma) · novembro de 2026 · Separação da biblioteca de portfólio

Escopo desta entrada: **Figma**. Sem mudança em código.

- Novo arquivo **Hope DS | Portfolio Components**, com os 19 componentes do portfólio mais Greeting Badge (22 componentes locais, contando Header Link e Side Navigation Item). Consome Foundation, Core Components, Phosphor Icons e Helper Components.
- Decisão de escopo revista: a entrada v2.2 abaixo mantinha os padrões do portfólio no Core. Passam a morar no arquivo próprio, para não poluir o Core ao trabalhar em outros produtos. Banner e Icon Button ficam no Core.
- Conferido na migração: tamanhos iguais aos originais, instâncias aninhadas religadas aos componentes locais, 270 de 278 preenchimentos sólidos ligados a variáveis do Foundation (as outras 8 são invisíveis ou vetores do logo), imagens preservadas.
- Páginas renomeadas nos dois arquivos: seção com prefixo `📁 ` (nomes em inglês) e componentes com prefixo `└ ` (regra em `GOVERNANCE.md`, seção 12.7). Os emojis de status (✅) saíram do nome das páginas.
- Arquivo de design **Portfolio** religado em 13 de novembro de 2026: 168 instâncias de nível superior (Desktop V1 e Archive V2) trocadas dos componentes do Core pelos da biblioteca nova. Teste prévio em clones (tamanho, textos e valores de propriedade iguais) e nenhuma instância antiga restante. Os componentes aninhados vieram junto, porque cada componente novo já usa os irmãos locais.
- Removidos do **Core**: a página temporária `_EXPORT-PORTFOLIO`, a seção Portfolio patterns com as 19 páginas de componente e o Greeting Badge da página Badge. Antes, conferido que nenhum outro componente do Core usava esses componentes.
- Nomes de seção do Core traduzidos para inglês (Primitives, Forms, Feedback, Navigation, Overlays and data).
- Decisão de 13 de novembro de 2026: **Case Callout** e **Lightbox** voltam ao Figma, porque os dois estão em uso no site (Lightbox em toda imagem de `.case-section`, nos 4 cases; Case Callout em Dotz e Cloud Cost Intelligence). Case Callout entra no Portfolio Components (página `└ Case Callout`, propriedades Quote, Attribution e Show attribution). Lightbox entra no Core (página `└ Lightbox`, em Overlays and data; propriedades Caption e Show caption). O marca-texto Solar do Case Callout segue só no código (`.text-highlight`). O fundo do Lightbox usa Neutral/ink a 88% com blur de 12px, como o CSS, e não o token Scrim (50% no Light), porque a imagem é o foco; se isso virar regra, vale criar um token de scrim forte no Foundation.
- Pendente, a cargo de Renan: publicar o Portfolio Components e o Core de novo para os dois componentes ficarem disponíveis nas bibliotecas.
- Confirmado por Renan em 13 de novembro de 2026: Core republicado, biblioteca atualizada no arquivo Portfolio, sem atualização pendente nem instância desligada.
- Documento `claude/REVISAO-GERAL-2026-11.md` arquivado e removido do projeto em 13 de novembro de 2026. O histórico da revisão está nas entradas v2.2 e v2.5; os débitos abertos estão na entrada v2.4 e em "Débitos conhecidos do Figma".

---

## v2.4 · novembro de 2026 · Nomes em inglês, tipografia única e ícones (código e docs)

Espelhamento do Figma v2.2/v2.3 no código e na documentação, mais as decisões de limpeza de 12/11/2026.

**Código (`css/`, `index.html`, `design-system.html`)**
- `tokens.css`: novos primitivos (`--color-night-500`, `--color-night-warning-soft`, `--color-night-info-soft`, `--color-success-deep`, `--color-warning-deep`, `--color-error-light`, `--color-info-light`); semânticos de disabled, scrim, Warning, Info, `--color-text-success`, `--color-text-error`, `--color-border-success`, `--color-border-error` (com overrides no dark); `--color-border-strong` no dark passou a `--color-night-500`.
- `tokens.css`: tokens `--icon-color-*` (equivalente do `Icon/Color` do Figma) e classes `.icon--<papel>` em `components.css`.
- Disabled sem `opacity` (`.btn:disabled`, `.case-card__action--disabled`); pendência nº 20 concluída.
- `.highlight-card h3` usa `--fs-h1` (32px), como no Figma.
- Space Mono removida (o `@import` e o `.brand-list li::before`, que agora usa `--font-body`).
- Classes em inglês: `.badge--ancora` virou `.badge--anchor`; `.text-ancora` virou `.text-anchor`.

**Documentação**
- `DESIGN.md` v2.4: YAML com nomes em inglês (`anchor`, `daybreak`, `border-base`, `success`, `error`...), botões descritos como no CSS (preto é a ação primária; Solar só na marca), badges senshi removidas (duplicavam `badge-success`, `warning`, `error`, `info`).
- `DESIGN-IMPLEMENTATION.md` v2.4: seção de tipografia reescrita para uma única família (Plus Jakarta Sans), tokens e classes em inglês, seção 3b com os tokens de ícone.
- `GOVERNANCE.md` v1.3 (seção 12, convenções do Figma) e `PATTERNS.md` v1.1.
- Não existe mais `--font-mono`. Nenhum documento cita outra família além da Plus Jakarta Sans.

**Débitos que seguem abertos**
- ~~Case Callout e Lightbox: removidos do Figma, ativos no código.~~ Resolvido em 13 de novembro de 2026 (v2.5): recriados no Figma.
- Brandbook (PDF): incluir `Night/500`, famílias de status, scrim, `error-light`, `success-deep` e os nomes em inglês. Será refeito no Figma, em arquivo próprio (a fazer depois).
- Componentes novos do Figma (Alert, Toast, Modal, Tabs etc.) ainda sem CSS; entram quando houver uso.
- Verificar visualmente `.btn:disabled` e o dark mode (oculto no site) depois de subir o código.

---

## v2.2 (Figma) · novembro de 2026 · Expansão do sistema (MINOR)

Escopo desta entrada: **Figma** (Hope DS | Foundation, Hope DS | Core Components, Hope DS | Helper Components e a biblioteca de ícones Phosphor).

### Decisão de escopo

- Renan decidiu ampliar o Hope além do portfólio, para servir a novos sistemas, aplicações futuras e cases práticos de entrevista. Ponto de partida: análise de 9 design systems de referência (Untitled UI, Animalia, Material 3, Carbon, Ant Design, Primer, Pajamas, Flowbite, shadcn). O Ant Design foi lido pela documentação pública, porque o arquivo do Figma não estava acessível.
- Efeito sobre o teste 4 de `GOVERNANCE.md` (seção 9, "projeto real hoje"): os primitivos genéricos de UI desta versão entram considerando esses usos como o projeto. Os demais testes (cobertura do existente, diferença visual vs comportamental, reuso real) continuam valendo. Revisar o texto do `GOVERNANCE.md` na revisão anual.
- Table e Card genérico ficam de fora por decisão de Renan: o Hope já tem vários cards definidos.

### Foundation (Figma)

**Estados disabled**
- Adicionado: primitivo `Night/500` (#69697E, texto, ícone e traço desabilitados no tema escuro).
- Adicionado: `Background/Disabled/Default`, `Text/Disabled/Default`, `Text/Disabled/On Disabled` e `Border/Disabled/Default`, nos modos Light, Dark e SigmaMD. SigmaMD replica os valores de Light por enquanto; a remoção do modo fica para decisão futura de Renan.
- Regra: o estado disabled vem destes tokens, não de `opacity`. Ícones usam `Text/Disabled` (modo Disabled da coleção `Hope · Icon`).
- Code syntax WEB: `--color-bg-disabled`, `--color-text-disabled`, `--color-text-on-disabled`, `--color-border-disabled`, `--color-night-500`.

**Tokens de status**
- Adicionado: família Warning (`Background/Warning/Default`, `Background/Warning/Soft`, `Text/Warning/Secondary`, `Text/Warning/On Warning`, `Border/Warning/Default`).
- Adicionado: família Info, com os mesmos cinco papéis.
- Adicionado: `Border/Positive/Default` e `Border/Danger/Default`, que completam a família de borda de status.
- Adicionado: primitivos `Functional/warning-deep`, `Functional/info-light`, `Night/warning-soft`, `Night/info-soft`.
- Contraste (WCAG 1.4.3, calculado): `Functional/warning` sozinho dá 3,4:1 sobre branco, então o texto de warning no Light usa `warning-deep` (5,9:1). `Functional/info` no Dark dá 2,3:1 sobre `Anchor/abyss`, então usa `info-light` (7,3:1). O texto sobre warning sólido é `Neutral/ink` (5,7:1), porque o branco dá só 3,4:1.
- Decisão: fundos sólidos de Warning e Info mantêm a mesma cor nos dois temas, porque o texto "On" é fixo.
- Code syntax WEB: `--color-bg-warning`, `--color-bg-warning-soft`, `--color-text-warning`, `--color-text-on-warning`, `--color-border-warning` (idem para info), `--color-border-success`, `--color-border-error`.

**Token de scrim**
- Adicionado: `Background/Utilities/Scrim` (Light rgba(13,13,15,0.5), Dark rgba(0,0,0,0.65), SigmaMD igual ao Light), code syntax `--color-bg-scrim`. Fundo escuro atrás de modais e drawers.
- Correção de decisão anterior: `Background/Utilities/Overlay` não basta como scrim. No Light ele é branco a 45% (véu de vidro) e não escurece nada. Overlay continua existindo, para o efeito de vidro.

**Correções de contraste no tema Dark**
- Adicionado: primitivo `Functional/error-light`.
- Alterado (Dark): `Text/Danger/Secondary` e `Border/Danger/Default` apontam para `Functional/error-light`. Contraste do texto de erro subiu de 2,91:1 para 6,88:1.
- Alterado (Dark): `Border/Default/Strong` aponta para `Night/500`. Contorno de controle subiu de 1,98:1 para 3,19:1 sobre `Background/Default/Default` (mínimo de 3:1 da WCAG 1.4.11). Sobre `Background/Default/Secondary` o valor é 2,83:1, abaixo do mínimo.

**Contraste do texto de sucesso (Light)**
- Adicionado: primitivo `Functional/success-deep` (#2A7347), code syntax `--color-success-deep`.
- Alterado (Light): `Text/Positive/Secondary` aponta para `Functional/success-deep` (antes `Functional/success`, 3,25:1 sobre branco). Novo contraste: 5,77:1 sobre branco e 4,79:1 sobre o fundo do Badge Success. O Dark continua com `Functional/success` (5,25:1). O modo SigmaMD não foi alterado (#3F9142).
- Efeito: o modo Positive de `Icon/Color` aponta para este token, então os ícones de sucesso também escurecem no Light. O texto do Badge Success passou a usar o token semântico.

**Coleção `Hope · Icon` (resolve a cor dos ícones ao trocar)**
- Problema: ao trocar o ícone de uma instância, as cores sobrescritas por vetor não seguiam o componente.
- Adicionado: coleção `Hope · Icon` com a variável `Icon/Color` (code syntax `--icon-color`) e 10 modos (Default, Secondary, Tertiary, On Neutral, Brand Hover, Disabled, Danger, Positive, Warning, Info), cada um com alias para um token semântico de texto.
- Limite do plano: 10 modos por coleção (Professional). Um modo novo exige consolidar um existente.
- Regra de uso: o modo explícito é definido no contêiner do ícone (raiz da variante ou frame `icon-slot`), nunca na instância do ícone, porque o modo definido na instância se perde na troca.

### Phosphor (biblioteca de ícones)

- Alterado: todos os vetores dos ícones (1.512 conjuntos, 12 variantes cada) passam a usar `Icon/Color`. Amostra de 1.824 componentes sem resíduo.
- Para inserir ou trocar um ícone em um componente novo, basta o contêiner ter o modo de `Icon/Color` certo.

### Core Components (Figma)

**Formulários:** Checkbox (Unchecked, Checked, Indeterminate), Radio, Switch (sem Error), Textarea (derivado do Input) e Select (só o gatilho; o painel usa o Menu). Tamanho único. Contorno em repouso usa `Border/Default/Strong` (WCAG 1.4.11). Não foi criado o componente Field: o Input já traz label, campo e texto de ajuda.

**Feedback:** Alert (Info, Success, Warning, Error), Toast (separado do Alert, z-index 500), Tooltip (4 placements, z-index 400), Progress, Spinner, Skeleton e Empty state (ícone Phosphor, sem ilustração).

**Navegação:** Tabs (item Tab), Breadcrumb, Pagination e Menu (item Default/Danger e painel).

**Overlays e dados:** Modal (480px, scrim, z-index 100/200), Popover (z-index 300), Avatar (3 tamanhos), Tag (interativa, diferente do Badge), Accordion. Valores de z-index seguem `DESIGN-IMPLEMENTATION.md`.

**Componentes alterados**
- Input, Textarea e Select: foco usa o focus ring e nasce o estado Hover. Input em erro usa `Border/Danger/Default`.
- **BREAKING:** `State=Active` virou `State=Focus` em Input, Textarea e Select (ordem: Default, Hover, Focus, Error, Disabled).
- Ícones: overrides de cor por vetor removidos; o modo de `Icon/Color` fica na raiz de cada variante (80) ou num frame `icon-slot` (16).
- Banner: usa o estilo do Badge Solar (`Background/Accent/Secondary`, `Text/Accent/Secondary`, sem borda). O eixo `Type` passou de `Warning` para `Notice`.

**Limpeza da revisão geral (12 de novembro de 2026)**
- **BREAKING (propriedades):** `Text` virou `Label` em Link e Header Link; `Description` virou `Helper text` em Input, Textarea e Select. O conjunto `Input Field` passou a se chamar `Input`. Regra completa na seção 12 do `GOVERNANCE.md` (v1.3).
- **BREAKING (variante):** Banner `Type=Warning` virou `Type=Notice`.
- Highlight Card (value) passou a usar `Heading/H1` (Plus Jakarta Sans, line-height 120%); Metric usa `Heading/H2`.
- Icon Button: variantes 44x44 exatos, padding em `space-none`. Button: padding vertical 12px ligado a `space-3`.
- Gaps de 10px (27 nós) ligados a `space-2`; Header, Footer e Logo Strip com gaps ligados a tokens. Exceção mantida: gap de 2px entre linhas de metadado (Work Experience Item e Case Hero).
- Estilos de texto ligados em Footer, About Bridge e Persona.
- Button Destructive: ícones ligados às propriedades `Icon L` e `Icon R`.
- 16 ícones desatualizados no arquivo foram trocados pelas versões atuais (136 instâncias); 42 overrides residuais realinhados.
- Descrições de componente preenchidas ou corrigidas (Icon Button, Link, Greeting Badge, Separator, Checkbox, Radio, Switch, Banner, Header Link, Footer, Side Navigation Item, Button, Input, Badge, Modal).
- **Removido:** a seção "Em revisão" (Highlight Card legacy, Case Callout, Lightbox). Se algum voltar, passa pelos quatro testes da seção 9 do `GOVERNANCE.md`.

**Organização:** páginas-divisória (Primitives, Forms, Feedback, Navigation, Overlays and data, Portfolio patterns; nomes traduzidos para inglês em 13 de novembro de 2026). Padrão de documentação (painel Info + specimen) aplicado a todas as páginas ✅ do Core; o Info é um componente no arquivo Hope DS | Helper Components.

### Débitos conhecidos do Figma

- Contorno de controle no Dark sobre fundo secundário: `Border/Default/Strong` dá 2,83:1 sobre `Background/Default/Secondary`.
- Modo SigmaMD de `Text/Positive/Secondary` mantém valor próprio (#3F9142). Decidir junto com a remoção do modo SigmaMD.
- `Hope · Icon` está no limite de 10 modos.
- Banner com eixo de valor único (`Notice`): remover o eixo se não surgir um segundo tipo (regra 12.2 do `GOVERNANCE.md`).
- Select sem variante aberta e Menu item sem ícone à esquerda: só entram quando houver uso.
- Table e Card genérico: adiados por decisão de Renan.
- ~~Lightbox usa Neutral/ink a 88% e não o token Scrim: decidir se vale criar um token de scrim forte no Foundation.~~ Resolvido em 13 de novembro de 2026 (v2.6): token `Scrim Strong`.
- Confirmar que o Foundation com `Functional/success-deep` foi publicado (a revisão geral deixou isso como passo de publicação).

---

*Hope Design System · CHANGELOG.md · v2.6.10 · novembro de 2026 · Renan Moura*
