# Modelo de projeto

Repositório-modelo (*template repository*): um molde para começar projetos novos já organizados. Todo repositório criado a partir dele nasce com os modelos de Issue e de pull request, os workflows do GitHub Actions e a lista de etiquetas.

As regras de organização ficam na skill `organizacao-github`, da conta do Claude. Este modelo traz os arquivos que o GitHub precisa para seguir essas regras.

## Mods

| Mod | O que faz |
| --- | --- |
| [Painel](mods/painel/) | Lembretes e progresso ao lado do chat, em listas recolhíveis: feitos da sessão, suas pendências, concluídos e novos itens. |

## Como começar um projeto novo

1. Nesta página, clique em **Use this template** → **Create a new repository**, escolha o nome e crie.
2. No repositório novo, abra a aba **Actions** e rode o workflow **Preparar repositório** (botão **Run workflow**). Ele cria as etiquetas, porque o GitHub não copia etiquetas do modelo.
3. Preencha o [CLAUDE.md](CLAUDE.md) com o que é do projeto: o que ele é, as áreas e as etiquetas delas, como testar e onde publicar.
4. Crie o marco (*milestone*) da primeira versão, na aba **Issues** → **Milestones**, e o branch de trabalho `versao/0.2`.
5. Troque este README pelo do projeto: como abrir ou usar, e links para [as novidades](docs/novidades-por-versao.md) e para as Issues.

## O que vem no modelo

| Arquivo | Para que serve |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | Regras próprias do projeto, que completam a skill. |
| [VERSION](VERSION) | Número da versão. Quando muda no `main`, sai uma release. |
| [docs/novidades-por-versao.md](docs/novidades-por-versao.md) | Novidades de cada versão e a linha que dá título à release. |
| [.github/etiquetas.json](.github/etiquetas.json) | Lista das etiquetas: tipo (`bug`, `enhancement`...) e área. |
| [.github/labeler.yml](.github/labeler.yml) | Qual etiqueta de área cada pull request ganha, pelos arquivos mudados. |
| [.github/ISSUE_TEMPLATE/](.github/ISSUE_TEMPLATE/) | Modelos de Issue: defeito, ideia e teste em aparelho. |
| [.github/pull_request_template.md](.github/pull_request_template.md) | Modelo de pull request com o checklist de pronto. |
| [.github/workflows/preparar-repositorio.yml](.github/workflows/preparar-repositorio.yml) | Cria as etiquetas (rodar uma vez). |
| [.github/workflows/testes.yml](.github/workflows/testes.yml) | Roda os testes de `tests/` a cada push. |
| [.github/workflows/etiquetas.yml](.github/workflows/etiquetas.yml) | Põe a etiqueta da área em cada pull request. |
| [.github/workflows/release.yml](.github/workflows/release.yml) | Cria a tag e a release quando `VERSION` muda no `main`. |
| [tests/](tests/) | Testes automáticos. O primeiro confere as etiquetas e a versão. |
