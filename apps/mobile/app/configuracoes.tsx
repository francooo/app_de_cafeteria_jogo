import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { AppState, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useVisitas } from '../src/checkin/Visitas';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { Folha } from '../src/componentes/Folha';
import { Icone, type NomeIcone } from '../src/componentes/Icone';
import { MensagemErro } from '../src/componentes/MensagemErro';
import { TelaInterna } from '../src/componentes/TelaInterna';
import { BASE } from '../src/sessao/api';
import { useSessao } from '../src/sessao/Sessao';
import { biometriaDisponivel, useTranca } from '../src/sessao/Tranca';
import { cores, raios } from '../src/tema/tokens';

const FALHOU = 'Não deu para salvar agora. Confira a internet e tente de novo.';

// Telas 43, 44 e 18b.
export default function Configuracoes() {
  const router = useRouter();
  const { eu, mudar, sair } = useSessao();
  const { apagarProgresso } = useVisitas();
  const { ligada, ligar, desligar } = useTranca();
  const [temBiometria, setTemBiometria] = useState(false);
  const [localizacao, setLocalizacao] = useState(false);
  const [folha, setFolha] = useState<'apagar' | 'sobre' | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // A permissão é do sistema: a tela só mostra como ela está.
  useFocusEffect(useCallback(() => {
    const ler = () => {
      void Location.getForegroundPermissionsAsync().then((p) => setLocalizacao(p.granted)).catch(() => {});
      void biometriaDisponivel().then(setTemBiometria).catch(() => {});
    };
    ler();
    const app = AppState.addEventListener('change', (e) => { if (e === 'active') ler(); });
    return () => app.remove();
  }, []));
  if (!eu) return null;

  const trocar = (dados: { avisaMissoes?: boolean; avisaBatalha?: boolean }) => {
    setErro(null);
    void mudar(dados).catch(() => setErro(FALHOU));
  };
  async function trocarBiometria() {
    setErro(null);
    try {
      if (ligada) await desligar();
      else if ((await ligar()) !== 'ok') setErro('A biometria não foi confirmada. Nada mudou.');
    } catch {
      setErro('Não deu para mudar a biometria. Tente de novo.');
    }
  }
  async function apagar() {
    setOcupado(true);
    setErro(null);
    try {
      await apagarProgresso();
      setFolha(null);
      router.dismissTo('/mapa');
    } catch {
      setErro('Não deu para apagar agora. Confira a internet e tente de novo.');
    } finally {
      setOcupado(false);
    }
  }
  const missoes = eu.avisaMissoes !== false, batalha = eu.avisaBatalha !== false;

  return (
    <TelaInterna titulo="Configurações">
      {!folha && <MensagemErro texto={erro} />}
      <Grupo titulo="Avisos">
        <Linha icone="sino" titulo="Missões novas" texto="Toda segunda" chave={missoes} aoTocar={() => trocar({ avisaMissoes: !missoes })} />
        <Linha icone="coroa" titulo="Batalha" texto="O resultado de cada semana" chave={batalha} aoTocar={() => trocar({ avisaBatalha: !batalha })} ultima />
      </Grupo>
      <Grupo titulo="Permissões">
        <Linha icone="centralizar" titulo="Localização" texto="Só com o app aberto. Muda nos ajustes do aparelho" chave={localizacao} aoTocar={() => void Linking.openSettings().catch(() => {})} ultima />
      </Grupo>
      {(temBiometria || ligada) && (
        <Grupo titulo="Segurança">
          <Linha icone="digital" titulo="Entrar com biometria" texto="Pede a digital, o rosto ou a senha do celular ao abrir" chave={ligada} aoTocar={() => void trocarBiometria()} ultima />
        </Grupo>
      )}
      <Grupo titulo="Conta">
        <Linha icone="pessoa" titulo="Editar perfil" aoTocar={() => router.push('/editar-perfil')} />
        <Linha icone="informacao" titulo="Sobre o jogo" texto="Créditos e fontes dos dados" aoTocar={() => setFolha('sobre')} />
        <Linha icone="cadeado" titulo="Privacidade" texto="Quais dados o app usa" aoTocar={() => void Linking.openURL(`${BASE}/privacidade`).catch(() => {})} />
        <Linha icone="certo" titulo="Termos de Uso" aoTocar={() => void Linking.openURL(`${BASE}/termos`).catch(() => {})} />
        <Linha icone="sair" titulo="Sair" texto={eu.email} aoTocar={() => void sair()} ultima />
      </Grupo>
      <View>
        <BotaoTexto cor={cores.coralFundo} texto="Apagar progresso" aoTocar={() => { setErro(null); setFolha('apagar'); }} />
        <BotaoTexto cor={cores.coralFundo} texto="Excluir conta" aoTocar={() => router.push('/excluir-conta')} />
      </View>

      <Folha titulo="Apagar o progresso?" aberta={folha === 'apagar'} aoFechar={() => { if (!ocupado) setFolha(null); }}>
        <Text style={s.corpo}>Seu XP, visitas, missões e emblemas voltam a zero. A conta e os pontos que você deu aos bairros continuam.</Text>
        <Text style={s.forte}>Não dá para desfazer.</Text>
        <MensagemErro texto={erro} />
        <View style={s.botoes}>
          <BotaoPrincipal perigo texto={ocupado ? 'Apagando…' : 'Apagar progresso'} desativado={ocupado} aoTocar={() => void apagar()} />
          <BotaoTexto texto="Manter meu progresso" aoTocar={() => { if (!ocupado) setFolha(null); }} />
        </View>
      </Folha>
      <Folha titulo="Sobre o jogo" aberta={folha === 'sobre'} aoFechar={() => setFolha(null)}>
        <Text style={s.corpo}>Cafeterias: © Overture Maps. Ruas, bairros e parques: © OpenStreetMap. Os prédios do mapa são ilustração.</Text>
        <Text style={s.corpo}>O jogo não tem vínculo com as cafeterias listadas. A lista não é um censo e pode ter locais fechados.</Text>
      </Folha>
    </TelaInterna>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={s.grupo}>
      <Text style={s.secao} accessibilityRole="header">{titulo}</Text>
      <View style={s.cartao}>{children}</View>
    </View>
  );
}

type PropsLinha = { icone: NomeIcone; titulo: string; texto?: string; chave?: boolean; ultima?: boolean; aoTocar: () => void };
function Linha({ icone, titulo, texto, chave, ultima = false, aoTocar }: PropsLinha) {
  return (
    <Pressable
      accessibilityRole={chave === undefined ? 'button' : 'switch'} accessibilityState={chave === undefined ? undefined : { checked: chave }}
      accessibilityLabel={texto ? `${titulo}. ${texto}` : titulo} onPress={aoTocar} style={[s.linha, ultima && s.ultima]}
    >
      <View style={s.disco}><Icone nome={icone} tamanho={23} /></View>
      <View style={s.flex}>
        <Text style={s.titulo}>{titulo}</Text>
        {texto && <Text style={s.texto}>{texto}</Text>}
      </View>
      {chave === undefined ? <Icone nome="setaDireita" tamanho={20} /> : <View style={[s.chave, chave && s.chaveLigada]}><View style={s.bola} /></View>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  grupo: { gap: 6 },
  secao: { fontFamily: 'DynaPuff_700Bold', fontSize: 21, lineHeight: 27, color: cores.espresso, marginLeft: 4 },
  cartao: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, paddingHorizontal: 14, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  linha: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1.5, borderColor: '#f0dcc4' },
  ultima: { borderBottomWidth: 0 },
  disco: { width: 44, height: 44, borderRadius: 22, backgroundColor: cores.bege, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 21, color: cores.espresso },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 18, color: cores.espresso },
  chave: { width: 54, height: 32, borderRadius: 16, padding: 4, backgroundColor: cores.contorno, alignItems: 'flex-start' },
  chaveLigada: { backgroundColor: cores.chimarrao, alignItems: 'flex-end' },
  bola: { width: 24, height: 24, borderRadius: 12, backgroundColor: cores.creme },
  corpo: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  forte: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  botoes: { gap: 6 },
});
