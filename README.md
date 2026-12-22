# Inspeção Industrial — Iran Vilacas

![Marca de Iran Vilacas](marca-iran.jpg)

Projeto de portfólio (Sistemas de Informação) que une experiência offshore/inspeção de pintura com desenvolvimento web. Uma página para cada tipo de inspeção — **Equipamentos**, **Líquido Penetrante (LP)**, **Partícula Magnética (PM)**, **Medição de Espessura**, **Ultrassom**, **Ensaio Visual de Solda** e **Pintura** — cada uma com formulário próprio, data de início, avanço (%) e status, além de foto, score de risco de corrosão, alertas, dashboard e laudo imprimível (PDF pelo navegador).

Site: https://iranvilacas.github.io/inspecao-industrial-ia/

## Sobre
Centraliza equipamentos, fotos, observações de campo e laudos, ajudando a priorizar manutenção pelo risco.

## Como funciona
1. Escolha o tipo de inspeção no menu recolhível (visão geral + 7 tipos + Informações): ele recolhe ao clicar numa opção e reabre ao clicar no botão “Selecionar inspeção”.
2. Cadastre com os campos daquele ensaio (ex.: método/revelador no LP, técnica/partícula no PM, nominal × medida na espessura com perda calculada, técnica/sonda/acoplante no ultrassom, processo/defeitos na solda, DFT/aderência na pintura), data de **início** e **avanço inicial**.
3. Atualize o avanço pelo controle deslizante na lista: 0% = não iniciada, 1–99% = em andamento, 100% = concluída.
4. Acompanhe avanço médio por tipo na visão geral, priorize pelos alertas alto/crítico e gere o laudo em PDF.

## Informações
Aba educativa com seções sobre Inspeção de Equipamentos, Líquido Penetrante, Partícula Magnética, Espessura e Ultrassom (o que é, para que serve, como funciona e limitações).

## Benefícios
Dashboard de críticos, histórico com foto, priorização por risco, laudo padronizado e uso no celular em campo.

## FAQ
- **Substitui inspeção certificada?** Não; é triagem/priorização.
- **Como o score é calculado?** Regra determinística auditável em `core.js`.
- **Onde ficam os dados?** Só no navegador (localStorage).

## Como rodar
Abra `index.html` ou sirva a pasta: `python3 -m http.server 8000`. Sem build, sem dependências.

## Como explicar em entrevista (honesto)
- Score determinístico e explicável em `core.js` (corrosão, perda de espessura, idade, ambiente offshore/químico, revestimento) — dá para auditar cada ponto.
- Lógica pura separada da interface (`core.js` × `app.js`), testável em Node: `node tests/core.test.js`.
- Próximos passos: API (Java/Spring Boot ou Node) + banco, autenticação e upload de fotos em storage.
- Não substitui inspeção certificada; é ferramenta de triagem/priorização.

## Testes
`node tests/core.test.js` — 24 verificações: risco/alertas/laudo, avanço/status, perda de espessura e resumos por tipo/geral.

Autor: Iran Vilacas de Oliveira Barros Junior — Rio das Ostras/RJ.
