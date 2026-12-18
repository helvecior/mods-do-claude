import { expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

const PANE = {
  plugin: 'painel',
  component: 'Pane',
  requestId: 'painel',
  props: {
    title: 'Painel',
    isFocused: false,
    bodyColumns: 50,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

/** O arquivo da lista, onde quer que o sistema o tenha posto (no Windows, C:\\projeto). */
const lista = (disco: Map<string, string>): string =>
  [...disco.entries()].find(([k]) => k.replace(/\\/g, '/').endsWith('/projeto/.claude/painel.json'))?.[1] ?? '{}'

/** Um disco de mentira: o arquivo da lista guardado na memória. */
const montar = (on: Parameters<TestBody>[1]) => {
  const disco = new Map<string, string>()
  let relogio = 1
  const abertos = new Set<string>()
  on('session.root', () => ({ value: '/projeto' }))
  on('session.id', () => ({ value: 'sessao-1' }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.open', (_, e) => {
    abertos.add(e.id)

    return { value: { isPlaced: true } }
  })
  on('ui.close', (_, e) => {
    abertos.delete(e.id)

    return { value: undefined }
  })
  on('ui.panes', () => ({
    value: [...abertos].map(id => ({ id, title: id, isShown: true, isFocused: false, isPlaced: true })),
  }))
  on('fs.read', (_, e) => {
    const texto = disco.get(e.path)
    if (texto === undefined) throw new Error('ENOENT')

    return { value: texto }
  })
  on('fs.write', (_, e) => {
    disco.set(e.path, e.text)
    relogio += 1

    return { value: undefined }
  })
  on('fs.stat', (_, e) => {
    if (!disco.has(e.path)) throw new Error('ENOENT')

    return { value: { kind: 'file', size: 1, mtimeMs: relogio, isLink: false, version: relogio } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('command.run', () => ({ text: '' }))
  mock.store(on)
  const clock = mock.clock(on)

  return { disco, abertos, clock }
}

test('/pendencia adiciona um item que aparece no painel, com link', async ($, on) => {
  const { disco } = montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await $.command.run({
    command: 'pendencia',
    args: 'revisar o PR https://github.com/helvecior/mods-do-claude/pull/7',
  } as never)

  const salvo = JSON.parse(lista(disco))
  expect(salvo.pendencias[0].texto).toBe('revisar o PR')

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /revisar o PR/ }))?.text).toBe('revisar o PR')
    expect(await ui.find({ type: 'Text', text: /Suas pendências/ })).toBeDefined()
    await ui.unmount()
  }
})

test('marcar feito move o item para Concluídos', async ($, on) => {
  const { disco } = montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'pendencia', args: 'escrever o README' } as never)
  const id = JSON.parse(lista(disco)).pendencias[0].id

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: `marcar-${id}` })
  const salvo = JSON.parse(lista(disco))
  expect(typeof salvo.pendencias[0].feita).toBe('number')
  await ui.unmount()
})

test('remover pede um segundo toque', async ($, on) => {
  const { disco } = montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'pendencia', args: 'apagar isto' } as never)
  const itens = () => JSON.parse(lista(disco)).pendencias
  const id = itens()[0].id

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: `remover-${id}` })
  expect(itens().length).toBe(1)
  await ui.press({ key: `remover-${id}` })
  expect(itens().length).toBe(0)
  await ui.unmount()
})

test('hooks registram arquivo editado e commit da sessão', async ($, on) => {
  const { disco } = montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Edit', file_path: '/projeto/src/a.ts', old_string: 'a', new_string: 'b' })
  await $.tool.call({ tool: 'Edit', file_path: '/projeto/src/a.ts', old_string: 'b', new_string: 'c' })
  await $.tool.call({ tool: 'Bash', command: 'git commit -m "Primeiro commit"' })

  const feitos = JSON.parse(lista(disco)).feitos
  expect(feitos.map((f: { texto: string }) => f.texto)).toEqual(['src/a.ts', 'Commit: Primeiro commit'])
  expect(feitos[0].vezes).toBe(2)
})

test('/painel fecha e abre o painel', async ($, on) => {
  const { abertos, clock } = montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await clock.settle()
  expect(abertos.has('painel')).toBe(true)
  await $.command.run({ command: 'painel', args: '' } as never)
  expect(abertos.has('painel')).toBe(false)
  await $.command.run({ command: 'painel', args: '' } as never)
  expect(abertos.has('painel')).toBe(true)
})

test('na coluna da direita o widget mostra as listas; no canto, o resumo', async ($, on) => {
  montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'pendencia', args: 'ver a barra lateral' } as never)

  const naBarra = await $.ui.mount({
    ...PANE,
    surface: 'desktop',
    props: { ...PANE.props, placement: 'widget', anchoredEdges: [] },
  })
  expect(await naBarra.find({ type: 'Text', text: /Suas pendências/ })).toBeDefined()
  await naBarra.unmount()

  const noCanto = await $.ui.mount({
    ...PANE,
    surface: 'desktop',
    props: { ...PANE.props, placement: 'widget', anchoredEdges: ['bottom', 'right'] },
  })
  expect(await noCanto.find({ type: 'Text', text: /Suas pendências/ })).toBeUndefined()
  expect((await noCanto.find({ type: 'Text', text: /1 pendência/ }))?.text).toBe('1 pendência')
  await noCanto.unmount()
})

test('o botãozinho acima da caixa de mensagem abre e fecha a lista', async ($, on) => {
  const { abertos, clock } = montar(on)
  await $.session.start({ cwd: '/projeto', surface: 'desktop', isInteractive: true })
  await clock.settle()
  const BANDA = { plugin: 'painel', component: 'AbovePrompt', requestId: 'banda', props: { hasSurvey: false } } as const
  const ui = await $.ui.mount({ ...BANDA, surface: 'desktop' } as never)
  expect(abertos.has('painel')).toBe(true)
  await ui.press({ key: 'alternar-painel' })
  expect(abertos.has('painel')).toBe(false)
  await ui.press({ key: 'alternar-painel' })
  expect(abertos.has('painel')).toBe(true)
  await ui.unmount()
})
