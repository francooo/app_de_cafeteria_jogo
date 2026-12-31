import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { contarBairros } from '../cafes/lista';
import { useExplorar } from '../cafes/Explorar';
import { cores } from '../tema/tokens';
import { Folha } from './Folha';
import { Pino } from './Icone';

// Tela 6.
export function FolhaBairros({ aberta, aoFechar, aoEscolher }: { aberta: boolean; aoFechar: () => void; aoEscolher: (b: string | null) => void }) {
  const { cafes, bairro } = useExplorar();
  const linhas = useMemo(
    () => [{ nome: null as string | null, quantidade: cafes.length }, ...contarBairros(cafes)],
    [cafes],
  );
  return (
    <Folha titulo="Escolha o bairro" aberta={aberta} aoFechar={aoFechar}>
      <FlatList
        data={linhas}
        style={s.lista}
        contentContainerStyle={s.conteudo}
        initialNumToRender={12}
        keyExtractor={(l) => l.nome ?? 'todos'}
        renderItem={({ item }) => {
          const ligado = item.nome === bairro;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: ligado }}
              onPress={() => aoEscolher(item.nome)}
              style={({ pressed }) => [s.linha, ligado && s.ligada, pressed && s.tocada]}
            >
              <Pino />
              <Text style={s.nome}>{item.nome ?? 'Porto Alegre toda'}</Text>
              <Text style={s.conta}>{item.quantidade} {item.quantidade === 1 ? 'café' : 'cafés'}</Text>
            </Pressable>
          );
        }}
      />
    </Folha>
  );
}

const s = StyleSheet.create({
  lista: { flexGrow: 0, flexShrink: 1 },
  conteudo: { gap: 6 },
  linha: { minHeight: 52, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: cores.creme },
  ligada: { backgroundColor: '#f7cf5c' },
  tocada: { transform: [{ scale: 0.98 }] },
  nome: { flex: 1, fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 17, lineHeight: 23, color: cores.espresso },
  conta: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 21, color: cores.espresso },
});
