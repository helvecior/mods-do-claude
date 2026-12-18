# Testes automáticos

Cada arquivo `*.js` desta pasta é um teste. O workflow [testes.yml](../.github/workflows/testes.yml) roda todos a cada push, em qualquer branch, e o resultado aparece no commit e no pull request.

Regras para um teste novo:

- Ele roda com `node tests/<arquivo>.js`, sem argumentos.
- Ele escreve uma linha por conferência: `OK    ...` quando passou e `FALHA ...` quando falhou.
- Ele termina com erro (`process.exit(1)`) se alguma conferência falhou.
- Se ele usa o Playwright (um navegador controlado pelo teste), o workflow instala o Playwright sozinho.

Teste novo entra sozinho, sem mudar o workflow.
