// Painel de lembretes e progresso, ao lado do chat.
// O que ele faz e por quê: mods/painel/README.md.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Dados, Feito, Pendencia, Rascunho } from '../types'

type Motor = EngineInterface

const PAINEL = 'painel'
/** Onde a lista fica, dentro da pasta do projeto. */
const ARQUIVO = '.claude/painel.json'
/** Concluídos mais velhos que isto vão para o histórico. */
const DIAS_ATE_HISTORICO = 3
/** Quantas sessões de feitos automáticos o arquivo guarda. */
const SESSOES_GUARDADAS = 10

const VAZIO: Dados = { versao: 1, pendencias: [], feitos: [], sessoes: {} }
const ABERTAS_PADRAO: Record<string, boolean> = { pendencias: true }
const RASCUNHO_VAZIO: Rascunho = { texto: '', link: '', autor: 'voce' }

const dados = atom({ plugin: 'painel', key: 'dados' } as const, VAZIO, {
  shape: 'dados-1',
})
const abertas = atom(
  { plugin: 'painel', key: 'abertas' } as const,
  ABERTAS_PADRAO,
  { shape: 'abertas-1' },
)
const visivel = atom({ plugin: 'painel', key: 'visivel' } as const, false)
const formulario = atom(
  { plugin: 'painel', key: 'formulario' } as const,
  false,
)
const remover = atom({ plugin: 'painel', key: 'remover' } as const, '')
const rascunho = atom(
  { plugin: 'painel', key: 'rascunho' } as const,
  RASCUNHO_VAZIO,
  { shape: 'rascunho-1' },
)
const sessao = atom({ plugin: 'painel', key: 'sessao' } as const, '')

// ---------- dados no arquivo do projeto ----------

const novoId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

const caminho = async ($: Motor): Promise<string> =>
  `${await $.session.root()}/${ARQUIVO}`

/** Lê o arquivo; um arquivo ausente ou estragado vale como lista vazia. */
const lerArquivo = async ($: Motor): Promise<Dados> => {
  try {
    const texto = await $.fs.read(await caminho($))
    const lido = JSON.parse(texto) as Partial<Dados>

    return {
      versao: 1,
      pendencias: Array.isArray(lido.pendencias) ? lido.pendencias : [],
      feitos: Array.isArray(lido.feitos) ? lido.feitos : [],
      sessoes:
        lido.sessoes && typeof lido.sessoes === 'object' ? lido.sessoes : {},
    }
  } catch {
    return VAZIO
  }
}

/** Data de modificação do arquivo, para notar mudanças de outras sessões. */
let visto = 0

/** Lê o arquivo de novo, aplica a mudança, grava e redesenha. */
const mudar = async ($: Motor, fn: (d: Dados) => Dados): Promise<Dados> => {
  const novo = fn(await lerArquivo($))
  const onde = await caminho($)
  await $.fs.write(onde, JSON.stringify(novo, null, 2) + '\n')
  visto = (await $.fs.stat(onde).catch(() => ({ mtimeMs: 0 }))).mtimeMs
  await update($, dados, () => novo)
  await retitular($, novo)

  return novo
}

const abertasDe = (d: Dados) => d.pendencias.filter(p => !p.feita)

const titulo = (d: Dados): string => {
  const n = abertasDe(d).length

  return n === 0
    ? 'Painel'
    : `Painel · ${n} ${n === 1 ? 'pendência' : 'pendências'}`
}

const retitular = async ($: Motor, d: Dados) => {
  if (await read($, visivel)) {
    await $.ui.open({ id: PAINEL, title: titulo(d), placement: 'widget' })
  }
}

// ---------- abrir e fechar ----------

const abrir = async ($: Motor) => {
  await $.store.set('painel.visivel', true)
  // Um painel aberto sem a pessoa pedir só aparece em telas largas; ele fica
  // esperando sem ser desenhado. Reabre para que o pedido conte como dela.
  const esperando = (await $.ui.panes()).some(p => p.id === PAINEL && !p.isPlaced)
  if (esperando) await $.ui.close({ id: PAINEL })
  // No app, pede a forma de widget: a pessoa arrasta o widget para a coluna
  // da direita (a barra da sessão), e lá ele mostra as listas inteiras.
  const aberto = await $.ui.open({
    id: PAINEL,
    title: titulo(await read($, dados)),
    placement: 'widget',
  })
  // O botão acima da caixa de mensagem só some se o painel aparece de verdade.
  await update($, visivel, () => aberto.isPlaced)

  return aberto
}

const fechar = async ($: Motor) => {
  await update($, visivel, () => false)
  await $.store.set('painel.visivel', false)
  await $.ui.close({ id: PAINEL })
}

const alternar = async ($: Motor): Promise<string> => {
  const estaAberto = (await $.ui.panes()).some(p => p.id === PAINEL && p.isPlaced)
  if (estaAberto) {
    await fechar($)

    return 'Painel fechado. /painel abre de novo.'
  }
  const aberto = await abrir($)

  return aberto.isPlaced
    ? 'Painel aberto.'
    : `Painel pedido, mas não coube na tela agora: ${aberto.reason}`
}

const mudarListas = async ($: Motor, fn: (a: Record<string, boolean>) => Record<string, boolean>) => {
  const nova = await update($, abertas, fn)
  await $.store.set('painel.abertas', nova)
}

// ---------- pendências ----------

const normalizarAutor = (autor: string): string => {
  const a = autor.trim().toLowerCase()
  if (a === '' || a === 'voce' || a === 'você' || a === 'eu') return 'voce'
  if (a === 'claude') return 'claude'

  return autor.trim()
}

const adicionar = async ($: Motor, texto: string, link: string, autor: string) => {
  const limpo = texto.trim()
  if (limpo === '') return false
  const endereco = link.trim()
  const item: Pendencia = {
    id: novoId(),
    texto: limpo,
    autor: normalizarAutor(autor),
    criada: Date.now(),
    sessao: await read($, sessao),
    ...(endereco === '' ? {} : { link: endereco }),
  }
  await mudar($, d => ({ ...d, pendencias: [...d.pendencias, item] }))
  // "Suas pendências" abre sozinha quando chega item novo.
  await mudarListas($, a => ({ ...a, pendencias: true }))

  return true
}

/** Separa um link do fim do texto: "/pendencia revisar PR https://..." */
const separarLink = (args: string): { texto: string; link: string } => {
  const achado = args.match(/\s*(https?:\/\/\S+)\s*$/)
  if (!achado || achado.index === undefined) return { texto: args, link: '' }

  return { texto: args.slice(0, achado.index), link: achado[1] ?? '' }
}

// ---------- feitos automáticos ----------

const registrarFeito = async ($: Motor, tipo: Feito['tipo'], texto: string) => {
  const id = await read($, sessao)
  if (id === '') return
  await mudar($, d => {
    const igual = d.feitos.find(
      f => f.sessao === id && f.tipo === tipo && f.texto === texto,
    )
    const feitos = igual
      ? d.feitos.map(f =>
          f === igual ? { ...f, vezes: f.vezes + 1, quando: Date.now() } : f,
        )
      : [
          ...d.feitos,
          { id: novoId(), sessao: id, tipo, texto, quando: Date.now(), vezes: 1 },
        ]
    // Guarda só as últimas sessões.
    const ordem = Object.entries({ ...d.sessoes, [id]: d.sessoes[id] ?? Date.now() })
      .sort((a, b) => b[1] - a[1])
      .slice(0, SESSOES_GUARDADAS)
    const ficam = new Set(ordem.map(([s]) => s))

    return {
      ...d,
      sessoes: Object.fromEntries(ordem),
      feitos: feitos.filter(f => ficam.has(f.sessao)),
    }
  })
}

const relativo = (raiz: string, arquivo: string): string => {
  const r = raiz.replace(/\\/g, '/').replace(/\/$/, '')
  const a = arquivo.replace(/\\/g, '/')

  return a.toLowerCase().startsWith(r.toLowerCase() + '/')
    ? a.slice(r.length + 1)
    : a
}

/** A mensagem de um `git commit -m "..."` ou de um heredoc. */
const mensagemDoCommit = (comando: string): string => {
  const aspas = comando.match(/-m\s+(["'])([\s\S]*?)\1/)
  const heredoc = comando.match(/<<\s*'?EOF'?\s*\n([\s\S]*?)\n\s*EOF/)
  const texto = heredoc?.[1] ?? aspas?.[2] ?? ''
  const linha = texto.trim().split('\n')[0]?.trim() ?? ''

  return linha === '' ? 'Commit' : `Commit: ${linha}`
}

/** Comandos que valem registro, pela ordem em que são procurados. */
const IMPORTANTES: RegExp[] = [
  /\bgit\s+(push|merge|rebase|tag|checkout\s+-b|switch\s+-c)\b[^;&|\n]*/,
  /\bgh\s+(pr|issue|release)\s+\w+/,
  /\b(npm|pnpm|yarn|bun)\s+(test|install|ci|run\s+[\w:-]+|build)\b/,
  /\b(pytest|cargo\s+(build|test)|go\s+test|dotnet\s+(build|test))\b/,
  /\bnode\s+tests?\/\S+/,
  /\bclaude\s+plugin\s+\w+/,
]

const comandoImportante = (comando: string): string | undefined => {
  for (const padrao of IMPORTANTES) {
    const achado = comando.match(padrao)
    if (achado) return achado[0].trim().slice(0, 80)
  }

  return undefined
}

// ---------- desenho ----------

const doisDigitos = (n: number) => String(n).padStart(2, '0')
const dataHora = (ms: number): string => {
  const d = new Date(ms)

  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)} ${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`
}

const rotuloDoLink = (link: string): string => {
  const gh = link.match(/github\.com\/[^/]+\/[^/]+\/(issues|pull)\/(\d+)/)
  if (gh) return `${gh[1] === 'pull' ? 'PR' : 'Issue'} #${gh[2]}`
  const host = link.match(/^https?:\/\/([^/]+)/)

  return host?.[1] ?? link
}

const escritoPor = (autor: string): string =>
  autor === 'voce'
    ? 'Escrito por você'
    : autor === 'claude'
      ? 'Escrito pelo Claude'
      : `Escrito por ${autor}`

const ICONE: Record<Feito['tipo'], string> = {
  arquivo: '✎',
  commit: '●',
  comando: '›',
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const ida = await next(e)
    await $.command.register({
      name: 'painel',
      description: 'Abre ou fecha o painel de lembretes e progresso',
    })
    await $.command.register({
      name: 'pendencia',
      description: 'Adiciona uma pendência ao painel (um link no fim vira pílula)',
      argumentHint: '<texto> [link]',
    })

    const id = await $.session.id()
    await update($, sessao, () => id)
    const guardadas = await $.store.get('painel.abertas')
    if (guardadas && typeof guardadas === 'object') {
      await update($, abertas, () => guardadas as Record<string, boolean>)
    }

    const lidos = await lerArquivo($)
    visto = (await $.fs.stat(await caminho($)).catch(() => ({ mtimeMs: 0 }))).mtimeMs
    await update($, dados, () => lidos)

    // O painel volta como estava: aberto, a menos que tenha sido fechado.
    if ((await $.store.get('painel.visivel')) !== false) {
      void abrir($)
    }

    // Nota mudanças feitas por outra sessão do mesmo projeto, ou à mão.
    $.clock.every(5000, async () => {
      const agora = await $.fs.stat(await caminho($)).catch(() => undefined)
      if (!agora || agora.mtimeMs === visto) return
      visto = agora.mtimeMs
      const antes = abertasDe(await read($, dados)).length
      const novos = await lerArquivo($)
      await update($, dados, () => novos)
      await retitular($, novos)
      if (abertasDe(novos).length > antes) {
        await mudarListas($, a => ({ ...a, pendencias: true }))
      }
    })

    return ida
  })

  on('command.run', { command: 'painel' }, async $ => ({
    text: await alternar($),
  }))

  on('command.run', { command: 'pendencia' }, async ($, e) => {
    const { texto, link } = separarLink(e.args)
    const ok = await adicionar($, texto, link, 'voce')
    if (ok && !(await read($, visivel))) await abrir($)

    return {
      text: ok
        ? `Pendência adicionada: ${texto.trim()}`
        : 'Escreva o texto depois do comando: /pendencia revisar o README',
    }
  })

  // O painel fechado pelo X da própria janela também conta como fechado.
  on('ui.close', async ($, e, next) => {
    const r = await next(e)
    if (e.id === PAINEL && e.origin.kind === 'person') {
      await update($, visivel, () => false)
      await $.store.set('painel.visivel', false)
    }

    return r
  }).catch(($, e, next) => next(e))

  // Feitos automáticos: arquivos editados, commits e comandos importantes.
  on('tool.call', async ($, e, next) => {
    const r = await next(e)
    try {
      if (!('result' in r) || r.isError) return r
      const ferramenta = String(e.tool)
      const entrada = e as unknown as Record<string, unknown>
      if (ferramenta === 'Edit' || ferramenta === 'Write' || ferramenta === 'NotebookEdit') {
        const arquivo = entrada.file_path ?? entrada.notebook_path
        if (typeof arquivo === 'string' && !arquivo.replace(/\\/g, '/').endsWith(ARQUIVO)) {
          await registrarFeito($, 'arquivo', relativo(await $.session.root(), arquivo))
        }
      } else if (ferramenta === 'Bash' || ferramenta === 'PowerShell') {
        const comando = entrada.command
        if (typeof comando === 'string') {
          if (/\bgit\s+commit\b/.test(comando)) {
            await registrarFeito($, 'commit', mensagemDoCommit(comando))
          }
          const importante = comandoImportante(comando)
          if (importante) await registrarFeito($, 'comando', importante)
        }
      }
    } catch {
      // Registrar é extra: uma falha aqui nunca atrapalha a ferramenta.
    }

    return r
  }).catch(($, e, next) => next(e))

  // Botãozinho no canto direito, logo acima da caixa de mensagem: abre e
  // fecha a lista com um toque. A API de mods não põe botões na barra do topo
  // da janela; este é o lugar do lado direito mais perto que ela permite.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const aberto = await read($, visivel)
    const n = abertasDe(await read($, dados)).length

    return (
      <Box flexDirection="row" flexGrow={1} justifyContent="flex-end">
        <Button key="alternar-painel" plain onPress={() => void alternar($)}>
          <Text color="claude">{aberto ? '✕' : '☰'}</Text>
          <Text dimColor>{aberto ? ' Ocultar lista' : n === 0 ? ' Lista' : ` Lista · ${n}`}</Text>
        </Button>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PAINEL }, async ($, e) => {
    const { Box, Button, Text, Link, Input, Select } = $.ui.resolve(e)
    const d = await read($, dados)
    const listas = await read($, abertas)
    const idSessao = await read($, sessao)
    const pendentes = abertasDe(d)

    // Widget no canto do chat: só o resumo. Na coluna da direita (a barra da
    // sessão, anchoredEdges vazio) ele mostra as listas inteiras.
    const naBarraDaSessao =
      e.props.placement === 'widget' && (e.props.anchoredEdges?.length ?? 0) === 0
    if (e.props.placement === 'widget' && !naBarraDaSessao) {
      return (
        <Box flexDirection="column">
          <Text color="claude" bold>
            {pendentes.length} {pendentes.length === 1 ? 'pendência' : 'pendências'}
          </Text>
          {pendentes.slice(0, 3).map(p => (
            <Text wrap="truncate-end">☐ {p.texto}</Text>
          ))}
        </Box>
      )
    }

    const largura = Math.max(20, e.props.bodyColumns)
    const agora = Date.now()
    const limite = agora - DIAS_ATE_HISTORICO * 24 * 60 * 60 * 1000
    const concluidos = d.pendencias
      .filter(p => p.feita)
      .sort((a, b) => (b.feita ?? 0) - (a.feita ?? 0))
    const recentes = concluidos.filter(p => (p.feita ?? 0) >= limite)
    const historico = concluidos.filter(p => (p.feita ?? 0) < limite)
    const feitosDaSessao = d.feitos.filter(f => f.sessao === idSessao)
    const outrasSessoes = Object.entries(d.sessoes)
      .filter(([s]) => s !== idSessao && d.feitos.some(f => f.sessao === s))
      .sort((a, b) => b[1] - a[1])
    const novosNaSessao = d.pendencias.filter(p => p.sessao === idSessao).length
    const confirmar = await read($, remover)
    const formAberto = await read($, formulario)
    const r = await read($, rascunho)

    const alternarLista = (nome: string) => () =>
      void mudarListas($, a => ({ ...a, [nome]: !a[nome] }))

    const cabecalho = (nome: string, rotulo: string, conta: number) => (
      <Button key={`lista-${nome}`} plain onPress={alternarLista(nome)}>
        <Text color="claude">{listas[nome] ? '▾' : '▸'} </Text>
        <Text bold>{rotulo}</Text>
        <Text dimColor> {conta}</Text>
      </Button>
    )

    const marcar = (p: Pendencia) => () =>
      void mudar($, x => ({
        ...x,
        pendencias: x.pendencias.map(q =>
          q.id === p.id
            ? q.feita
              ? { ...q, feita: undefined }
              : { ...q, feita: Date.now() }
            : q,
        ),
      }))

    const tocarRemover = (p: Pendencia) => async () => {
      if ((await read($, remover)) !== p.id) {
        await update($, remover, () => p.id)

        return
      }
      await update($, remover, () => '')
      await mudar($, x => ({
        ...x,
        pendencias: x.pendencias.filter(q => q.id !== p.id),
      }))
    }

    const cartao = (p: Pendencia) => (
      <Box
        key={`cartao-${p.id}`}
        flexDirection="column"
        borderStyle="round"
        borderColor={p.feita ? 'inactive' : 'subtle'}
        paddingX={1}
      >
        <Box flexDirection="row" gap={1}>
          <Button key={`marcar-${p.id}`} plain onPress={marcar(p)}>
            <Text color={p.feita ? 'success' : 'claude'}>{p.feita ? '☑' : '☐'}</Text>
          </Button>
          <Text strikethrough={!!p.feita} dimColor={!!p.feita}>
            {p.texto}
          </Text>
        </Box>
        <Box flexDirection="row" gap={1} flexWrap="wrap">
          {p.link !== undefined && (
            <Box borderStyle="round" borderColor="claude" paddingX={1}>
              <Link href={p.link} label={`↗ ${rotuloDoLink(p.link)}`} />
            </Box>
          )}
          <Text dimColor>
            {escritoPor(p.autor)}
            {p.feita ? ` · feito em ${dataHora(p.feita)}` : ''}
          </Text>
          <Button key={`remover-${p.id}`} plain onPress={tocarRemover(p)}>
            <Text color={confirmar === p.id ? 'error' : 'inactive'}>
              {confirmar === p.id ? 'tocar de novo para remover' : 'remover'}
            </Text>
          </Button>
        </Box>
      </Box>
    )

    const linhaFeito = (f: Feito) => (
      <Text wrap="truncate-end">
        <Text color={f.tipo === 'commit' ? 'claude' : 'subtle'}>{ICONE[f.tipo]} </Text>
        {f.texto}
        {f.vezes > 1 ? <Text dimColor> ×{f.vezes}</Text> : ''}
      </Text>
    )

    const enviar = async () => {
      const atual = await read($, rascunho)
      const ok = await adicionar($, atual.texto, atual.link, atual.autor)
      if (ok) {
        await update($, rascunho, () => RASCUNHO_VAZIO)
        await update($, formulario, () => false)
      }
    }

    return (
      <Box flexDirection="column" width={largura}>
        <Box flexDirection="column" overflowY="scroll" gap={1}>
          {/* Feitos na sessão */}
          <Box flexDirection="column">
            {cabecalho('feitos', 'Feitos na sessão', feitosDaSessao.length)}
            {listas.feitos && (
              <Box flexDirection="column" paddingLeft={2}>
                {feitosDaSessao.length === 0 && (
                  <Text dimColor>Nada ainda nesta sessão.</Text>
                )}
                {feitosDaSessao.map(linhaFeito)}
                {outrasSessoes.map(([s, inicio]) => (
                  <Box key={`sessao-${s}`} flexDirection="column" marginTop={1}>
                    <Text dimColor>Sessão de {dataHora(inicio)}</Text>
                    {d.feitos.filter(f => f.sessao === s).map(linhaFeito)}
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {/* Suas pendências */}
          <Box flexDirection="column">
            {cabecalho('pendencias', 'Suas pendências', pendentes.length)}
            {listas.pendencias && (
              <Box flexDirection="column" gap={0}>
                {pendentes.length === 0 && (
                  <Box paddingLeft={2}>
                    <Text dimColor>Nenhuma pendência. /pendencia adiciona uma.</Text>
                  </Box>
                )}
                {pendentes.map(cartao)}
              </Box>
            )}
          </Box>

          {/* Concluídos */}
          <Box flexDirection="column">
            {cabecalho('concluidos', 'Concluídos', concluidos.length)}
            {listas.concluidos && (
              <Box flexDirection="column">
                {recentes.length === 0 && (
                  <Box paddingLeft={2}>
                    <Text dimColor>Nada concluído nos últimos {DIAS_ATE_HISTORICO} dias.</Text>
                  </Box>
                )}
                {recentes.map(cartao)}
                {historico.length > 0 && (
                  <Box flexDirection="column" paddingLeft={2}>
                    <Button key="lista-historico" plain onPress={alternarLista('historico')}>
                      <Text dimColor>
                        {listas.historico ? '▾' : '▸'} Histórico {historico.length}
                      </Text>
                    </Button>
                    {listas.historico && historico.map(cartao)}
                  </Box>
                )}
              </Box>
            )}
          </Box>

          {/* Novos itens */}
          <Box flexDirection="column">
            {cabecalho('novos', 'Novos itens', novosNaSessao)}
            {listas.novos && (
              <Box flexDirection="column" paddingLeft={2} gap={1}>
                {!formAberto && (
                  <Button
                    key="novo-abrir"
                    plain
                    onPress={() => void update($, formulario, () => true)}
                  >
                    <Text color="claude">+ Novo item</Text>
                  </Button>
                )}
                {formAberto && (
                  <Box flexDirection="column" gap={1}>
                    <Input
                      key="novo-texto"
                      label="Texto"
                      placeholder="O que precisa ser feito"
                      value={r.texto}
                      autoFocus
                      onInput={v => void update($, rascunho, x => ({ ...x, texto: v }))}
                      onSubmit={v => {
                        void update($, rascunho, x => ({ ...x, texto: v })).then(enviar)
                      }}
                    />
                    <Input
                      key="novo-link"
                      label="Link (opcional)"
                      placeholder="https://github.com/..."
                      value={r.link}
                      onInput={v => void update($, rascunho, x => ({ ...x, link: v }))}
                      onSubmit={v => {
                        void update($, rascunho, x => ({ ...x, link: v })).then(enviar)
                      }}
                    />
                    <Select
                      key="novo-autor"
                      label="De quem é"
                      value={r.autor}
                      options={[
                        { value: 'voce', label: 'Você' },
                        { value: 'claude', label: 'Claude' },
                      ]}
                      onSelect={v => void update($, rascunho, x => ({ ...x, autor: v }))}
                    />
                    <Box flexDirection="row" gap={1}>
                      <Button key="novo-adicionar" label="Adicionar" variant="primary" onPress={() => void enviar()} />
                      <Button
                        key="novo-cancelar"
                        label="Cancelar"
                        onPress={() => {
                          void update($, formulario, () => false)
                          void update($, rascunho, () => RASCUNHO_VAZIO)
                        }}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            )}
          </Box>

          <Button key="fechar-painel" plain onPress={() => void fechar($)}>
            <Text dimColor>Fechar painel (/painel abre de novo)</Text>
          </Button>
        </Box>
      </Box>
    )
  })
}
