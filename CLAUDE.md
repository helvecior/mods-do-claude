# Regras do projeto

As regras gerais de organização no GitHub (Issues, etiquetas, marcos, branches, commits, pull requests, versões, releases e testes) estão na skill `organizacao-github`, da conta do Claude do dono do projeto. Use a skill antes de qualquer trabalho neste repositório.

Este arquivo traz só o que é deste projeto. Em caso de conflito, o pedido mais recente do usuário vale mais que este arquivo, e este arquivo vale mais que a skill.

Origem de cada regra: **(usuário)** foi pedida pelo usuário; **(ambiente)** vem das regras do ambiente de trabalho; **(prática)** foi adotada pelo Claude e mantida em todas as entregas.

## 1. O projeto

<!-- Preencha: o que é o projeto, onde fica o código principal e como abrir ou rodar. -->

## 2. Versão

- A versão fica no arquivo `VERSION`, na raiz. Quando ela muda no `main`, o workflow `release.yml` cria a tag e a release.
- <!-- Se a release deve levar um arquivo anexado, escreva o caminho em ANEXO, no topo de .github/workflows/release.yml. -->

## 3. Áreas e etiquetas

Cada área do projeto tem um documento, uma etiqueta e uma linha em `.github/labeler.yml` e em `.github/etiquetas.json`. O teste `tests/etiquetas.js` falha se faltar uma etiqueta.

| Área | Documento | Etiqueta |
| --- | --- | --- |
| Fora do produto: regras, documentos de processo, GitHub Actions e releases | este arquivo e `.github/` | `projeto` |
<!-- Acrescente uma linha por área, como: | Telas e botões | docs/areas/interface.md | area: interface | -->

## 4. Testes

<!-- Preencha: como testar (aparelhos, tamanhos de tela, temas, navegadores) e o que repetir em toda entrega. -->

## 5. Publicação

<!-- Preencha: onde o projeto é publicado a cada entrega (site, link, loja), ou "não se aplica". -->

## 6. Checklist de pronto

O checklist geral está na skill e no modelo de pull request. Itens a mais deste projeto:

<!-- Acrescente aqui, por exemplo: "Site republicado". -->
