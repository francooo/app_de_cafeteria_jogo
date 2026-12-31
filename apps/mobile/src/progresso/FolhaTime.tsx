import { useState } from 'react';
import { BotaoPrincipal } from '../componentes/BotaoPrincipal';
import { Flamulas, type Time } from '../componentes/Flamulas';
import { Folha } from '../componentes/Folha';
import { MensagemErro } from '../componentes/MensagemErro';

type Props = { aberta: boolean; atual: Time | null; aoFechar: () => void; aoEscolher: (t: Time) => Promise<void> | void };

// Tela 15b.
export function FolhaTime({ aberta, atual, aoFechar, aoEscolher }: Props) {
  const [novo, setNovo] = useState<Time | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const escolhido = novo ?? atual;
  function fechar() {
    setNovo(null);
    setErro(null);
    aoFechar();
  }
  async function pronto() {
    if (!escolhido || escolhido === atual) return fechar();
    setOcupado(true);
    setErro(null);
    try {
      await aoEscolher(escolhido);
      fechar();
    } catch {
      setErro('Não deu para trocar agora. Confira a internet e tente de novo.');
    } finally {
      setOcupado(false);
    }
  }
  return (
    <Folha titulo="Seu time" aberta={aberta} aoFechar={fechar}>
      <Flamulas escolhido={escolhido} aoEscolher={setNovo} />
      <MensagemErro texto={erro} />
      <BotaoPrincipal texto={ocupado ? 'Trocando…' : 'Pronto'} desativado={ocupado} aoTocar={() => void pronto()} />
    </Folha>
  );
}
