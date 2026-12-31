import * as SecureStore from 'expo-secure-store';

export const cofre = {
  ler: (chave: string) => SecureStore.getItemAsync(chave),
  gravar: (chave: string, valor: string) => SecureStore.setItemAsync(chave, valor),
  apagar: (chave: string) => SecureStore.deleteItemAsync(chave),
};
