## O que este pull request leva ao `main`

Versão: <!-- exemplo: 1.2.1, ou "não muda" -->
Pedidos: <!-- exemplo: #12 e #13, as Issues dos pedidos -->
Marco: <!-- exemplo: 1.3, ou "não se aplica" -->
Issues resolvidas: <!-- exemplo: Closes #7 -->

## Checklist de pronto

Marque cada item ou escreva "não se aplica" com o motivo. Os itens próprios do projeto estão no [CLAUDE.md](../CLAUDE.md).

- [ ] Testes passando, com os testes antigos repetidos, e os testes automáticos do GitHub Actions passando no último commit. Resultado:
- [ ] Versão aumentada no arquivo `VERSION`.
- [ ] Documentação da área atualizada.
- [ ] Cada pedido na sua Issue, com a etiqueta da área, o marco da versão e o comentário do que foi feito. `docs/novidades-por-versao.md` com as novidades da versão.
- [ ] Links e âncoras dos documentos alterados conferidos.
- [ ] Commit enviado ao branch de trabalho (`versao/X.Y` ou `chore/...`).
- [ ] Teste em aparelho de verdade: Issue `device-test` com o marco da versão e os problemas como sub-issues. Número:

## Congelado para teste

- [ ] Desde o início do teste, só entraram neste pull request correções do que o teste encontrou. Pedidos novos viraram Issues para o próximo ciclo: <!-- números, ou "nenhum" -->

## Aprovação e release

- [ ] O usuário aprovou esta versão.
- [ ] A seção "Novidades da versão" de `docs/novidades-por-versao.md` tem a linha `**Release vX.Y.Z** · título · resumo`.
- [ ] Depois do merge: release criada pelo GitHub Actions e conferida pelo Claude. Marco da versão fechado e o da seguinte criado.
