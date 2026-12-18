# Painel

Painel de lembretes e progresso que fica ao lado do chat, na aba Code do Claude Desktop (e no terminal, no modo de tela cheia).

## Por que existe

Para acompanhar o que precisa ser feito e o que já foi feito sem abrir uma segunda janela ou outra tela. O painel abre e fecha com um toque, então não ocupa espaço quando não é preciso.

## O que mostra

Quatro listas recolhíveis. Cada uma tem um contador no cabeçalho e, fechada, ocupa uma linha só. O painel lembra quais ficaram abertas, também entre sessões.

| Lista | O que tem |
| --- | --- |
| **Feitos na sessão** | O que o Claude fez nesta sessão, registrado sozinho: arquivos editados, commits e comandos importantes. Sessões anteriores aparecem embaixo, agrupadas pela data de início. |
| **Suas pendências** | Itens em aberto, em cartões: caixa de marcar feito, texto, link em pílula (Issue e pull request do GitHub aparecem como `Issue #12` ou `PR #7`) e quem escreveu ("Escrito por você", "Escrito pelo Claude"). Abre sozinha quando chega item novo. |
| **Concluídos** | Itens marcados como feitos, com a data. Os de mais de 3 dias vão para um **Histórico** recolhido dentro da lista. Desmarcar a caixa devolve o item às pendências. |
| **Novos itens** | Botão **+ Novo item**, que abre um formulário: texto, link (opcional) e de quem é. O contador mostra quantos itens foram criados nesta sessão. |

Remover um cartão pede dois toques: o primeiro troca o botão por "tocar de novo para remover".

O título do painel mostra quantas pendências estão abertas, por exemplo **Painel · 3 pendências**.

As cores vêm do tema em uso no Claude (claro, escuro ou um tema instalado). O destaque é o laranja do Claude do próprio tema; nenhuma cor é fixa no código.

## Como abrir e fechar

- **`/painel`**: abre ou fecha o painel.
- **Botãozinho no canto direito**, logo acima da caixa de mensagem: **☰ Lista · n** com o painel fechado, **✕ Ocultar lista** com ele aberto. Um toque abre ou fecha. A API de mods não deixa pôr botões na barra do topo da janela; este é o lugar do lado direito mais perto que ela permite.
- **Fechar**: o **X** do próprio painel, o botão **Fechar painel** no fim dele, ou `/painel`. Fechado, o painel some e o chat ocupa toda a largura.
- O painel volta na próxima sessão como ficou: aberto ou fechado. Aberto sozinho, no início da sessão, ele só aparece se a janela for larga; numa janela estreita, um toque em **☰ Lista** (ou `/painel`) abre o painel em qualquer largura.
- No Claude Desktop o painel abre como **widget**. Arraste o widget para a **coluna da direita** da aba Code (a barra da sessão, onde ficam Ambiente, Projetos, Instruções e Memória): lá ele mostra as quatro listas inteiras. No canto do chat, o widget mostra só o número de pendências e as três primeiras. Quem move o widget é a pessoa: a API de mods não deixa a mod escolher onde ele fica. Expandido, o painel fica à direita do chat.

Atalho de teclado: a API de mods não deixa criar um atalho próprio na aba Code do Claude Desktop. Use `/painel` ou o botão.

## Comandos

| Comando | O que faz |
| --- | --- |
| `/painel` | Abre ou fecha o painel. |
| `/pendencia <texto> [link]` | Adiciona uma pendência escrita por você. Um link no fim do texto vira a pílula do cartão. Exemplo: `/pendencia revisar o PR https://github.com/helvecior/mods-do-claude/pull/7` |

## Onde a lista fica

Num arquivo dentro da pasta do projeto onde o Claude Code está rodando:

```
<pasta do projeto>/.claude/painel.json
```

Cada projeto tem a sua lista, e ela sobrevive ao fim da sessão. Duas sessões no mesmo projeto usam o mesmo arquivo: o painel relê o arquivo a cada 5 segundos quando ele muda, então um item criado numa sessão aparece na outra. O arquivo é JSON legível e pode ser editado à mão.

Se não quiser a lista no Git do projeto, ponha `.claude/painel.json` no `.gitignore` dele.

O arquivo guarda os feitos automáticos das últimas 10 sessões; os mais antigos saem sozinhos.

## O que ocupa

- Um **painel** (pane) ao lado do chat, de id `painel`.
- Um **botão no canto direito, acima da caixa de mensagem** (uma linha da faixa acima do prompt).
- Os comandos **`/painel`** e **`/pendencia`**.
- Nada na barra de status.
- Duas chaves no armazenamento do Claude (`painel.abertas` e `painel.visivel`): quais listas estão abertas e se o painel fica aberto.

## O que os hooks fazem

Hooks rodam no computador de quem instala. Os deste mod **não rodam nenhum comando**: só observam as ferramentas que o Claude já usa e escrevem no arquivo da lista.

| Hook | O que faz |
| --- | --- |
| `session.start` | Registra os comandos, lê `.claude/painel.json`, abre o painel se ele estava aberto e confere o arquivo a cada 5 segundos. |
| `tool.call` | Depois que uma ferramenta termina sem erro, anota em "Feitos na sessão": o arquivo de `Edit`, `Write` e `NotebookEdit`; o commit de um `git commit` (com a primeira linha da mensagem); e comandos importantes de `Bash` e `PowerShell`: `git push`, `merge`, `rebase`, `tag`, branch novo, `gh pr/issue/release`, `npm/pnpm/yarn/bun test/install/ci/run/build`, `pytest`, `cargo build/test`, `go test`, `dotnet build/test`, `node tests/...` e `claude plugin ...`. Não muda nem bloqueia a ferramenta. |
| `ui.close` | Lembra que o painel foi fechado pelo X. |
| `command.run` | Responde a `/painel` e `/pendencia`. |
| `ui.render` | Desenha o painel e o botão acima da caixa de mensagem. |

Acesso a arquivos: lê e grava só `<pasta do projeto>/.claude/painel.json`.

## Como instalar

Enquanto o repositório não é um marketplace de plugins, a mod roda a partir da pasta:

1. Clone o repositório.
2. No arquivo `~/.claude/settings.json`, aponte a variável `CLAUDE_CODE_PLUGIN_DIRS` para a pasta da mod (caminho completo):

   ```json
   {
     "env": {
       "CLAUDE_CODE_PLUGIN_DIRS": "C:\\Users\\<você>\\Projetos\\mods-do-claude\\mods\\painel"
     }
   }
   ```

3. Abra uma sessão nova na aba Code do Claude Desktop. O painel aparece ao lado do chat.

No terminal: `claude --plugin-dir <pasta da mod>`.

## Testes

`claude plugin test mods/painel` roda `hooks/painel.test.tsx`: adicionar com `/pendencia`, marcar feito, remover com dois toques, registro de arquivo editado e commit, e abrir e fechar com `/painel`, no terminal e no desktop.
