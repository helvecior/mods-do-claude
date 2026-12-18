// Contrato do painel: os valores que ele guarda em $.state.

/** Uma pendência: algo que o Helvecio (ou o Claude) precisa fazer. */
export type Pendencia = {
  id: string
  texto: string
  /** Link opcional: Issue, pull request ou qualquer endereço https. */
  link?: string
  /** Quem escreveu: 'voce', 'claude' ou outro nome. */
  autor: string
  /** Quando foi criada (milissegundos). */
  criada: number
  /** Quando foi marcada como feita; ausente enquanto está aberta. */
  feita?: number
  /** Sessão em que foi criada. */
  sessao?: string
}

/** Um feito automático: arquivo editado, commit ou comando importante. */
export type Feito = {
  id: string
  sessao: string
  tipo: 'arquivo' | 'commit' | 'comando'
  texto: string
  quando: number
  /** Quantas vezes aconteceu na sessão (arquivos editados várias vezes). */
  vezes: number
}

/** O que fica no arquivo .claude/painel.json do projeto. */
export type Dados = {
  versao: 1
  pendencias: Pendencia[]
  feitos: Feito[]
  /** Início de cada sessão, para dar nome aos grupos de feitos. */
  sessoes: Record<string, number>
}

/** Rascunho do formulário de novo item. */
export type Rascunho = { texto: string; link: string; autor: string }

declare module 'claude-code' {
  interface PluginState {
    painel: {
      dados: Shaped<Dados>
      /** Quais listas estão abertas, pelo nome da lista. */
      abertas: Shaped<Record<string, boolean>>
      /** Se o painel está aberto agora. */
      visivel: boolean
      /** Se o formulário de novo item está aberto. */
      formulario: boolean
      /** Id da pendência esperando o segundo toque para ser removida. */
      remover: string
      rascunho: Shaped<Rascunho>
      /** Id da sessão atual. */
      sessao: string
    }
  }
}
