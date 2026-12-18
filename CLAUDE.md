# Regras do projeto

As regras gerais de organização no GitHub (Issues, etiquetas, marcos, branches, commits, pull requests, versões, releases e testes) estão na skill `organizacao-github`, da conta do dono. Uma cópia dela fica em `.claude/skills/organizacao-github/SKILL.md`, para que quem trabalhar neste repositório tenha as mesmas regras, mesmo sem a skill na própria conta. Use a skill antes de qualquer trabalho neste repositório.

Este arquivo traz só o que é deste projeto. Em caso de conflito, o pedido mais recente do usuário vale mais que este arquivo, e este arquivo vale mais que a skill. Regra que serviria a outros repositórios não fica aqui: ela vai para a skill (no repositório `modelo-de-projeto` e na conta do dono).

Origem de cada regra: **(usuário)** foi pedida pelo usuário; **(ambiente)** vem das regras do ambiente de trabalho; **(prática)** foi adotada pelo Claude e mantida em todas as entregas.

## 1. O projeto

- Coleção de mods para o Claude: temas, painéis, faixas, barra de status, avisos, comandos de barra (`/`) e hooks. **(usuário)**
- Cada mod fica na sua pasta, `mods/<nome>/`, e é independente das outras: nenhuma mod importa arquivo de outra. **(usuário)**
- `mods/<nome>/README.md` é a fonte de verdade da mod: o que ela faz, por que existe, como se comporta, o que ela ocupa (por exemplo, a barra de status) e, se tiver hooks, quais comandos eles rodam. **(usuário)**
- O `README.md` da raiz é o índice: uma linha por mod, com link para a pasta. **(prática)**
- Onde as mods rodam: Claude Code no terminal, aba Code do Claude Desktop e tarefas do Cowork. Elas não rodam no chat do claude.ai nem no celular. **(ambiente)**
- O nome do produto (Claude) pode aparecer no código e nos textos das mods. Nomes de modelo só aparecem quando a mod precisa deles, como uma barra de status que mostra o modelo em uso. **(usuário)**

## 2. Versão

- Cada mod é um componente independente, no sentido da skill: tem a sua versão, o seu marco, o seu branch de trabalho e a sua release. Não existe versão da coleção. **(usuário)**
- A versão da mod fica no manifesto dela, e as novidades em `mods/<nome>/NOVIDADES.md`. **(prática)**

## 3. Áreas e etiquetas

Cada mod é uma área: documento `mods/<nome>/README.md`, etiqueta `mod: <nome>` e linha `mods/<nome>/**` em `.github/labeler.yml` e em `.github/etiquetas.json`. Mod nova ganha as três coisas no mesmo trabalho. O teste `tests/etiquetas.js` falha se faltar uma etiqueta. **(prática)**

| Área | Documento | Etiqueta |
| --- | --- | --- |
| Fora das mods: regras, documentos de processo, GitHub Actions e releases | este arquivo e `.github/` | `projeto` |
<!-- Uma linha por mod: | Tema escuro | mods/tema-escuro/README.md | mod: tema-escuro | -->

## 4. Ideias

- Ideia de **mod nova**: Discussions, categoria Ideas. Quando for decidido fazer, a discussão vira Issue e a mod ganha pasta e README. **(usuário)**
- Ideia para uma **mod que já existe**: Issue `enhancement` com a etiqueta da mod, sem marco. **(prática)**

## 5. Testes

- Automáticos (`tests/`): conferem, em cada mod, se o manifesto é válido, se a versão segue `X.Y.Z` e se cada arquivo citado no manifesto existe. **(prática)**
- Manual: o dono testa no Claude Desktop, na aba Code. **(usuário)** No modelo de resposta, "Aparelho" é "Claude Desktop (aba Code), sistema e versão do app". Terminal e Cowork só quando a mod for feita para eles. **(prática)**
- Mods que ocupam o mesmo lugar (duas barras de status, dois temas, hooks no mesmo evento) são testadas também com a outra ligada. **(prática)**
- Uma mod que deixa de funcionar depois de uma atualização do Claude Code vira `bug`, com a versão antiga e a nova. **(prática)**

## 6. Publicação

<!-- A confirmar: o repositório funciona como marketplace de plugins, e cada pessoa instala as mods pelo comando de instalação do Claude Code. -->

## 7. Colaboradores

As regras de autoria e de aprovação estão na skill. Deste projeto:

- Antes de instalar uma mod com hooks, ler no README quais comandos ela roda: hooks rodam no computador de quem instala. **(prática)**

## 8. Checklist de pronto

O checklist geral está na skill e no modelo de pull request. Itens a mais deste projeto:

- README da mod atualizado, incluindo o que ela ocupa e o que os hooks rodam.
- Linha da mod no índice do `README.md` da raiz.
