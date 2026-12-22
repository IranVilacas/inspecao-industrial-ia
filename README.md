# Inspeção Industrial — Iran Vilacas

![Marca de Iran Vilacas](marca-iran.jpg)

Projeto de portfólio (Sistemas de Informação) que une experiência offshore/inspeção de pintura com desenvolvimento web: cadastro de equipamentos e inspeções, foto, score de risco de corrosão, alertas, dashboard e laudo imprimível (PDF pelo navegador).

Site: https://iranvilacas.github.io/inspecao-industrial-ia/

## Sobre
Centraliza equipamentos, fotos, observações de campo e laudos, ajudando a priorizar manutenção pelo risco.

## Como funciona
1. Cadastre o equipamento (nome/tag, tipo, local, ambiente).
2. Registre corrosão, espessura restante, idade, revestimento, foto e observações.
3. Receba o score de risco (0–100) por regra transparente e explicável.
4. Priorize pelos alertas alto/crítico e gere o laudo em PDF.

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
`node tests/core.test.js` — 6 verificações da lógica de risco/alertas/laudo.

Autor: Iran Vilacas de Oliveira Barros Junior — Rio das Ostras/RJ.
