import { momentoLocal } from '@bah/regras';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { useExplorar } from '../../src/cafes/Explorar';
import type { Cafe } from '../../src/cafes/lista';
import { Comemoracao } from '../../src/checkin/Comemoracao';
import { lerPosicao, type Falha } from '../../src/checkin/posicao';
import { avaliar, textoLonge, type Avaliacao } from '../../src/checkin/regras';
import { Situacao } from '../../src/checkin/Situacao';
import { useVisitas, type Desfecho } from '../../src/checkin/Visitas';
import { BotaoPrincipal } from '../../src/componentes/BotaoPrincipal';
import { BotaoTexto } from '../../src/componentes/BotaoTexto';
import { Icone, Pino } from '../../src/componentes/Icone';
import { permitirLocalizacao } from '../../src/localizacao/useLocalizacao';
import { cores } from '../../src/tema/tokens';

type Fase = { tipo: 'lendo' } | { tipo: Falha } | Exclude<Avaliacao, { tipo: 'perto' }> | Desfecho;

// Telas 10, 24, 26, 27 e 28. A leitura do QR (telas 9, 23 e 25) entra aqui depois.
export default function Checkin() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { cafes, mostrarNoMapa } = useExplorar();
  const { registrar } = useVisitas();
  const cafe = cafes.find((c) => c.id === id);
  const [fase, setFase] = useState<Fase>({ tipo: 'lendo' });
  const ocupado = useRef(false);

  const tentar = useCallback(async (alvo: Cafe) => {
    if (ocupado.current) return;
    ocupado.current = true;
    setFase({ tipo: 'lendo' });
    try {
      const l = await lerPosicao().catch((): Falha => 'sem_sinal');
      if (typeof l === 'string') return setFase({ tipo: l });
      const a = avaliar(l, alvo);
      setFase(a.tipo === 'perto' ? await registrar(alvo, l) : a);
    } finally {
      ocupado.current = false;
    }
  }, [registrar]);

  const comecou = useRef(false);
  useEffect(() => {
    if (!cafe || comecou.current) return;
    comecou.current = true;
    void tentar(cafe);
  }, [cafe, tentar]);

  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/mapa'));
  const irAoMapa = () => {
    if (cafe) mostrarNoMapa(cafe.id);
    router.dismissTo('/mapa');
  };
  if (!cafe) return <Situacao arte={null} titulo="Este café saiu da lista" texto="Escolha outro no mapa." aoVoltar={voltar} />;

  const deNovo = () => void tentar(cafe);
  const nome = <Text style={s.forte}>{cafe.nome}</Text>;
  const rota = <Image source={require('../../assets/missoes/rota-do-bairro.webp')} style={s.rota} contentFit="cover" />;
  const situacao = (titulo: string, texto: ReactNode, botao: string, aoTocar: () => void, extra?: ReactNode) => (
    <Situacao
      arte={rota} titulo={titulo} texto={texto} extra={extra} aoVoltar={voltar}
      pe={<BotaoPrincipal texto={botao} aoTocar={aoTocar} />}
    />
  );

  switch (fase.tipo) {
    case 'lendo':
      return (
        <Situacao
          aoVoltar={voltar} titulo="Só um instante" texto={<>Conferindo se você está em {nome}.</>}
          arte={<Image source={require('../../assets/objetos/xicara.webp')} style={s.xicara} contentFit="contain" />}
          extra={<ActivityIndicator size="large" color={cores.mostardaFunda} accessibilityLabel="Lendo a localização" />}
        />
      );
    case 'longe':
      return (
        <Situacao
          arte={rota} titulo="Falta um pedacinho" aoVoltar={voltar}
          texto={<>Você está a {textoLonge(fase.metros)} de {nome}. Chegue a menos de 100 m para fazer check-in.</>}
          extra={
            <View style={s.caminho} accessible={false} importantForAccessibility="no-hide-descendants">
              <Text style={s.voce}>Você</Text>
              <View style={s.pontos} />
              <Text style={s.distancia}>{textoLonge(fase.metros)}</Text>
              <View style={s.pontos} />
              <Pino tamanho={30} cor={cores.coral} />
            </View>
          }
          pe={<><BotaoPrincipal texto="Ver no mapa" aoTocar={irAoMapa} /><BotaoTexto texto="Já cheguei, tentar de novo" aoTocar={deNovo} /></>}
        />
      );
    case 'desligada':
      return situacao('Ligue a localização', <>É ela que confirma que você está em {nome}.</>, 'Ligar localização',
        () => void permitirLocalizacao().catch(() => false).then((ok) => { if (ok) deNovo(); }));
    case 'aproximada':
      return (
        <Situacao
          arte={rota} titulo="Falta a localização precisa" aoVoltar={voltar}
          texto="O app só recebeu a sua região aproximada. Nos ajustes do aparelho, abra as permissões do Bah, Café! e ligue a localização precisa."
          pe={<><BotaoPrincipal texto="Abrir ajustes" aoTocar={() => void Linking.openSettings().catch(() => {})} /><BotaoTexto texto="Já liguei, tentar de novo" aoTocar={deNovo} /></>}
        />
      );
    case 'sem_sinal':
    case 'imprecisa':
      return situacao('O GPS está perdido', 'O sinal está fraco aqui dentro. Chegue perto da porta ou de uma janela e tente de novo.', 'Tentar de novo', deNovo);
    case 'simulada':
      return situacao('Essa posição é simulada', 'Um aplicativo está mudando a localização do aparelho. Desligue-o para fazer check-in.', 'Tentar de novo', deNovo);
    case 'recusada':
      return situacao('Esse check-in não valeu', fase.texto, 'Voltar ao mapa', irAoMapa);
    case 'guardada':
      return (
        <Situacao
          titulo="Visita guardada"
          texto={fase.semInternet
            ? <>Você está sem internet. O check-in em {nome} ficou salvo e entra quando a conexão voltar.</>
            : <>O servidor não respondeu agora. O check-in em {nome} ficou salvo, e o app envia sozinho.</>}
          arte={
            <View>
              <Image source={require('../../assets/objetos/xicara.webp')} style={s.xicara} contentFit="contain" />
              <View style={s.nuvem}><Icone nome={fase.semInternet ? 'semInternet' : 'relogio'} tamanho={34} cor={cores.cremeClaro} /></View>
            </View>
          }
          extra={
            <View style={s.horario}>
              <View style={s.relogio}><Icone nome="relogio" tamanho={23} /></View>
              <View style={s.horarioTextos}>
                <Text style={s.hora}>Hoje, {momentoLocal(new Date(fase.em)).hora}h</Text>
                <Text style={s.menor}>O XP vale pelo horário da visita, por até 24 horas.</Text>
              </View>
            </View>
          }
          pe={<BotaoPrincipal texto="Voltar ao mapa" aoTocar={irAoMapa} />}
        />
      );
    case 'confirmada':
      return <Comemoracao cafe={cafe} resultado={fase.resultado} aoTerminar={irAoMapa} />;
  }
}

const s = StyleSheet.create({
  forte: { fontFamily: 'Nunito_800ExtraBold' },
  rota: { width: 162, height: 125, borderRadius: 40, borderWidth: 6, borderColor: cores.creme, boxShadow: '0 8px 20px rgba(90,50,20,0.2)' },
  xicara: { width: 170, height: 173 },
  nuvem: { position: 'absolute', right: -14, bottom: 6, width: 72, height: 72, borderRadius: 36, borderWidth: 5, borderColor: cores.latte, backgroundColor: cores.guaiba, alignItems: 'center', justifyContent: 'center' },
  caminho: { width: '100%', maxWidth: 420, flexDirection: 'row', alignItems: 'center', gap: 10 },
  voce: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 23, color: cores.espresso },
  pontos: { flex: 1, height: 0, borderTopWidth: 4, borderStyle: 'dotted', borderColor: cores.mostardaFunda },
  distancia: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, lineHeight: 23, color: cores.espresso, backgroundColor: cores.mostarda, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 13, paddingVertical: 6 },
  horario: { width: '100%', maxWidth: 420, borderRadius: 22, backgroundColor: cores.creme, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  relogio: { width: 44, height: 44, borderRadius: 22, backgroundColor: cores.bege, alignItems: 'center', justifyContent: 'center' },
  horarioTextos: { flex: 1 },
  hora: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  menor: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
});
