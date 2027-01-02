/** O que o app e a API registram quando algo falha. Nunca leva quem é a pessoa. */
export type Falha = { origem: 'app' | 'api'; versao: string; sistema: string; tela: string; mensagem: string; pilha: string };

/** Tira do texto o que pode identificar alguém ou dizer onde a pessoa está. */
export function limparTexto(texto: string): string {
  return texto
    // Erro de banco traz os valores da consulta: nome, e-mail, posição.
    .replace(/params:[^]*?(?=\n\s*at |$)/g, 'params: [removidos]')
    .replace(/[^\s@"'<>()=,:]+@[^\s@"'<>()=,:]+/g, '[e-mail]')
    .replace(/eyJ[\w-]+\.[\w-]+(\.[\w-]*)?/g, '[código]')
    .replace(/[\w-]{32,}/g, (c) => (/\d/.test(c) ? '[código]' : c))
    .replace(/\?[^\s)'"]*/g, '')
    .replace(/-?\b\d{1,3}\.\d{3,}/g, '[número]');
}

const corte = (v: unknown, maximo: number) => limparTexto(typeof v === 'string' ? v : '').slice(0, maximo);

export function montarFalha(origem: Falha['origem'], f: { [k in Exclude<keyof Falha, 'origem'>]?: unknown }): Falha {
  return {
    origem, versao: corte(f.versao, 20), sistema: corte(f.sistema, 40), tela: corte(f.tela, 80),
    mensagem: corte(f.mensagem, 500) || 'sem mensagem', pilha: corte(f.pilha, 4000),
  };
}
