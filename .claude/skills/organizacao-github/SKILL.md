---
name: "organizacao-github"
description: "Regras gerais do Helvecio para organizar projetos no GitHub (Issues, etiquetas, marcos, branches, commits, PRs, versões, releases e testes). Use antes de trabalhar em qualquer repositório dele."
---

# Organização de projetos no GitHub

Estas são as regras gerais de organização que valem em todo repositório do Helvecio. O `CLAUDE.md` de cada repositório traz só o que é daquele projeto (o arquivo da versão, onde publicar, como testar, a lista de áreas) e pode trocar uma regra daqui. Em caso de conflito, vale o pedido mais recente do usuário, depois o `CLAUDE.md` do repositório, depois esta skill.

Antes de qualquer trabalho: ler o `CLAUDE.md` do repositório e consultar as Issues abertas.

O que vale para qualquer repositório fica nesta skill; o que é só de um projeto fica no `CLAUDE.md` dele. Regra nova que serviria a outros repositórios é proposta para esta skill, não escrita no `CLAUDE.md`.

## 1. Pedidos viram Issues

- Cada pedido fica na Issue da coisa que ele pede: `bug`, `enhancement` ou `documentation`, com a etiqueta da área. Não existe Issue só de pedido. O número do pedido é o número da Issue.
- Vários pedidos numa mensagem, numa lista numerada: cada item ganha a sua Issue e o seu commit. Se dois itens mexem na mesma coisa, juntar e avisar. Um item que é só pergunta não gera Issue nem commit.
- Formato da Issue: a parte **Pedido**, com o texto do usuário palavra por palavra como citação (`>`) e a linha **Data:** · **Origem:**; depois a parte **O que fazer**. Dentro das citações, títulos (`#`) viram negrito.
- Pedido sobre uma Issue aberta: comentário nela, no mesmo formato. Quando o pedido vem em várias mensagens, a descrição ganha **Resumo do pedido**, antes de "O que fazer", com o link de cada mensagem e o que a mais nova mudou.
- Pedido sobre uma Issue fechada: Issue nova com "Relacionada à #N". Reabrir só quando o que ela entregou não funcionou.
- Pedido ambíguo: escolher a leitura mais provável, fazer, e escrever a interpretação na resposta e na Issue.
- O que foi feito vai num comentário na Issue, com o link do pull request e o que mudou em cada arquivo, antes do merge.
- O que fica pendente numa entrega vira uma Issue com a descrição do que falta.

## 2. Etiquetas

Cada Issue tem uma etiqueta de tipo e uma ou mais de área.

- **Tipo**, em inglês: `bug`, `enhancement`, `documentation`, `device-test` (teste em aparelho de verdade), `waiting-for-owner` (espera uma decisão ou ação do usuário), `accessibility` (junto com outro tipo), `duplicate` e `wontfix` (estas duas fecham uma Issue com o motivo certo).
- **Área**: uma por parte do produto, definida no `CLAUDE.md` do repositório, mais `projeto` para o que não é o produto (regras, documentos de processo, GitHub Actions, releases). Issue que mexe em várias áreas leva todas. Issues de teste não levam área.
- Etiqueta automática nos pull requests: o workflow `etiquetas.yml` (actions/labeler) põe a área pela lista `.github/labeler.yml`. Área nova ganha a etiqueta e a linha no `labeler.yml` no mesmo trabalho.

## 3. Marcos e sub-issues

- Um marco (*milestone*) por versão junta as Issues escolhidas para ela e a Issue de teste. Issues de `projeto` e ideias não escolhidas ficam sem marco.
- As Issues de uma mesma área são agrupadas pela etiqueta da área, não por uma Issue "guarda-chuva": uma Issue só pode ter uma Issue-mãe, e a sub-issue fica reservada para o teste.
- Depois do merge da versão no `main`, fechar o marco e criar o da versão seguinte.
- Cada problema encontrado num teste vira uma Issue `bug` ou `enhancement` pendurada como sub-issue da Issue de teste (pela API: `POST issues/{teste}/sub_issues` com `sub_issue_id` = id numérico da Issue, não o número).

## 4. Branches

- O `main` guarda só a versão estável.
- Existe um único branch de trabalho, com o nome da próxima versão, como `versao/1.4`. Depois do merge, ele é apagado e um novo nasce do `main` com o nome da versão seguinte.
- Repositório com componentes independentes (definidos no `CLAUDE.md`, como uma coleção de mods): cada componente tem a sua versão, o seu marco (`<componente> X.Y`), o seu branch de trabalho (`versao/<componente>-X.Y`) e a sua tag e release (`<componente>-vX.Y.Z`). Pode haver um branch de trabalho por componente ao mesmo tempo, e o congelamento do teste vale só para o pull request daquele componente.
- Trabalho de organização (regras, modelos, arrumação) vai num branch curto `chore/<assunto>` e num pull request separado.
- Os links dos documentos apontam para o `main`, nunca para um branch de trabalho.
- Se o ambiente criar um branch temporário, avisar o usuário para apagá-lo. Push com `git push -u origin <branch>`, até 4 tentativas.

## 5. Commits

- Autor: quem pediu o trabalho, com o e-mail noreply do GitHub dessa pessoa (no caso do dono, `helvecior`). O Claude entra como co-autor pelas linhas `Co-Authored-By:` e `Claude-Session:` que o ambiente indicar.
- Em repositório compartilhado, quem aprova uma versão e faz o merge no `main` é o dono do repositório, a menos que o `CLAUDE.md` diga outra coisa.
- Mensagem em português com prefixo: `feat:` novidade, `fix:` correção, `docs:` documentação, `chore:` arrumação. Quando a versão muda, ela vai no fim: `feat: pausa só congela o timer (v3.7)`. O corpo lista as mudanças.
- Um commit por pedido. O commit ou o pull request que resolve uma Issue leva `Closes #N`.
- Nenhum nome de modelo de IA no código, nos comentários ou nos documentos, fora a linha de co-autoria.
- Dados pessoais do usuário, como o e-mail, não vão para serviços externos.

## 6. Pull requests

- Ciclo de cada trabalho: Issue → branch → pull request → teste → merge.
- Não abrir pull request sem o usuário pedir.
- Pull request em teste fica congelado: só entram correções do que o teste achou. Pedido novo vira Issue para o próximo ciclo, e o Claude avisa que fica para depois do merge. Conteúdo de um pull request aberto não é copiado para outro.
- Merge normal (*merge commit*), nunca rebase, e o branch apagado pelo botão "Delete branch".
- O modelo `.github/pull_request_template.md` traz o checklist de pronto do repositório e mais: "o usuário aprovou esta versão" e "release criada pelo GitHub Actions e conferida pelo Claude".

## 7. Versões e releases

- Versão `X.Y.Z`: o número do meio sobe com uma novidade, o último com um ajuste pequeno ou uma escolha entre opções. Mudança só em documentos não muda a versão. O lugar da versão fica no `CLAUDE.md` do repositório.
- `docs/novidades-por-versao.md` junta as novidades de todas as versões, da mais nova para a mais antiga. Cada versão tem a seção "Novidades da versão X", a linha **Pedidos:** (#N), a linha `**Release vX.Y.Z** · título · resumo` (o título não pode ter ` · `), a tabela do que mudou e os testes.
- Quem cria tag e release é o GitHub Actions (`release.yml`), quando a versão muda no `main`: tag `vX.Y.Z` no commit do merge, release marcada como Latest. Se a release já existe, não faz nada. Versão fora do `main` não ganha release.
- Depois de cada merge de versão, conferir se a release saiu e se a tag aponta para um commit com a versão certa.

## 8. Testes

- Os testes automáticos ficam em `tests/` e o workflow `testes.yml` roda cada arquivo a cada push, em qualquer branch. Cada pedido que muda o produto acrescenta os testes dele. Em cada entrega, repetir os testes antigos.
- Separar falhas do próprio teste de falhas do produto e dizer qual é qual.
- Cada versão ganha uma Issue de teste manual (`device-test`), aberta pelo modelo `.github/ISSUE_TEMPLATE/`, com o marco da versão. O texto principal tem só a versão, o link, as Issues e os pull requests envolvidos e as novidades em poucas palavras.
- O usuário conta o resultado no chat pelo modelo genérico: ❌ não funcionou, 🟡 funciona mas deve ficar diferente, ⏭ não testei, 💡 ideia nova. O que ele não escrever conta como testado e correto. Cada ❌ vira `bug`; cada 🟡 e 💡 vira `enhancement`, com o trecho citado, como sub-issue da Issue de teste.
- Sempre informar que o teste em aparelho de verdade está pendente.
- Onde testar (aparelhos, navegadores, programas) é definido no `CLAUDE.md`, e o campo "Aparelho" do modelo de resposta segue essa definição.

## 9. Documentação

- Todo pedido que muda o produto atualiza, no mesmo trabalho, a documentação da área. Quando uma regra muda, o texto é reescrito; regra que deixou de valer sai.
- Uma fonte para cada assunto: o `CLAUDE.md` trata só do processo; as regras do produto ficam nos documentos de cada área.
- O `README.md` diz como usar o projeto e aponta para as novidades e os pedidos; não repete as novidades nem o número da versão.
- Documentos em português, frases curtas, termos da área explicados na primeira vez. Nomes de arquivos e pastas sem espaço e sem acento.
- Antes de cada entrega, conferir os links e as âncoras dos documentos alterados.

## 10. Manutenção das regras

- Pedido para mudar uma regra: mudar o texto existente na seção certa, com a origem marcada (**(usuário)**, **(ambiente)** ou **(prática)**), e commitar junto.
- Números que mudam sempre (versão atual, último pedido) não ficam escritos nas regras.
- Quando o trabalho entra numa área nova do GitHub (ou de outra ferramenta) e há boas práticas ou recursos úteis, sugerir sem esperar a pergunta, explicar o que cada um faz e só aplicar depois da aprovação.

## 11. Entrega

No fim de cada entrega, mostrar no chat o checklist de pronto do repositório preenchido com ✅, ⏳ ou "não se aplica", sempre com o motivo, incluindo o resultado real dos testes (como "42 de 42 passaram") e o dos testes do GitHub Actions no último commit.

## 12. Repositório novo

O repositório-modelo `helvecior/modelo-de-projeto` já traz os modelos de Issue e de pull request, os workflows e a lista de etiquetas. Para começar um projeto:

1. No GitHub, abrir o repositório-modelo e clicar em **Use this template** → **Create a new repository**.
2. Na aba **Actions**, rodar o workflow **Preparar repositório**, que cria as etiquetas de `.github/etiquetas.json` (o GitHub não copia etiquetas do modelo).
3. Preencher o `CLAUDE.md` do repositório novo: arquivo da versão, áreas e as etiquetas delas, como testar e onde publicar. Acrescentar as áreas em `.github/etiquetas.json` e em `.github/labeler.yml`. Se o repositório for compartilhado, manter uma cópia desta skill em `.claude/skills/organizacao-github/SKILL.md`, para que os colaboradores tenham as mesmas regras sem a skill na conta deles; a cópia é atualizada sempre que a skill mudar.
4. Criar o marco da próxima versão e o branch de trabalho com o nome dela, como `versao/0.2` (o modelo começa na 0.1.0).