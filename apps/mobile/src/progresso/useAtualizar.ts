import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useVisitas } from '../checkin/Visitas';

/** Busca os números de novo sempre que a tela aparece. */
export function useAtualizar() {
  const { atualizar } = useVisitas();
  const [falhou, setFalhou] = useState(false);
  const tentar = useCallback(() => {
    setFalhou(false);
    void atualizar().then((ok) => setFalhou(!ok));
  }, [atualizar]);
  useFocusEffect(tentar);
  return { falhou, tentar };
}
