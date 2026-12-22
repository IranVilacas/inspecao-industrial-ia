# Inspeção Industrial com IA — Iran Vilacas

Projeto de portfólio (Sistemas de Informação) que une experiência offshore/inspeção de pintura com desenvolvimento web: cadastro de equipamentos e inspeções, foto, score de risco de corrosão, alertas, dashboard e laudo imprimível (PDF pelo navegador).

## Como rodar
Abra `index.html` no navegador ou sirva a pasta: `python3 -m http.server 8000`. Sem build, sem dependências. Dados ficam no `localStorage` do navegador.

## Como explicar em entrevista (honesto)
- A "IA" é **simulada e transparente**: um score determinístico e explicável em `core.js` (corrosão observada, perda de espessura, idade, ambiente offshore/químico e estado do revestimento), não um modelo treinado. Isso é proposital: dá para auditar cada ponto do score.
- A lógica pura fica separada da interface (`core.js` × `app.js`), por isso é testável em Node sem navegador: `node tests/core.test.js`.
- Próximos passos reais: API (Java/Spring Boot ou Node) + banco, autenticação, upload de fotos em storage, e aí sim um modelo de visão computacional para classificar corrosão a partir da foto, validado com inspetores.
- Não substitui inspeção certificada (ex.: NR-13, SNQC/ABRACO); é ferramenta de triagem/priorização.

## Funcionalidades
Dashboard com KPIs, alertas alto/crítico ordenados por score, busca, cadastro com foto (preview), laudo por equipamento, relatório geral imprimível, layout responsivo (celular/desktop).

## Testes
`node tests/core.test.js` — 6 verificações da lógica de risco/alertas/laudo.

Autor: Iran Vilacas de Oliveira Barros Junior — Rio das Ostras/RJ.
