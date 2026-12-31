import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useExplorar } from '../src/cafes/Explorar';
import { Comemoracao } from '../src/checkin/Comemoracao';
import { Situacao } from '../src/checkin/Situacao';
import { useVisitas } from '../src/checkin/Visitas';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';

/** Resposta de uma visita guardada que o app enviou sozinho. */
export default function VisitaEnviada() {
  const router = useRouter();
  const { cafes, mostrarNoMapa } = useExplorar();
  const { respostas, verResposta } = useVisitas();
  // Fica com a primeira: a lista muda quando a pessoa termina de ver.
  const [resposta] = useState(respostas[0]);
  const cafeId = resposta && resposta.tipo !== 'guardada' ? resposta.cafeId : null;
  const cafe = cafes.find((c) => c.id === cafeId);
  const terminar = () => {
    if (resposta) verResposta();
    if (cafe) mostrarNoMapa(cafe.id);
    router.dismissTo('/mapa');
  };
  if (resposta?.tipo === 'confirmada') return <Comemoracao cafe={cafe} resultado={resposta.resultado} aoTerminar={terminar} />;
  return (
    <Situacao
      arte={<Image source={require('../assets/objetos/xicara.webp')} style={{ width: 170, height: 173 }} contentFit="contain" />}
      titulo={resposta ? 'Essa visita não valeu' : 'Nada por aqui'}
      texto={resposta?.tipo === 'recusada' ? `${cafe ? `${cafe.nome}. ` : ''}${resposta.texto}` : 'Não há visita enviada para mostrar.'}
      pe={<BotaoPrincipal texto="Voltar ao mapa" aoTocar={terminar} />}
    />
  );
}
