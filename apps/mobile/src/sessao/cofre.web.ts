// A versão web existe só para conferir as telas durante o desenvolvimento.
export const cofre = {
  ler: async (chave: string) => localStorage.getItem(chave),
  gravar: async (chave: string, valor: string) => localStorage.setItem(chave, valor),
  apagar: async (chave: string) => localStorage.removeItem(chave),
};
