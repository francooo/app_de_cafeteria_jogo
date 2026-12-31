import { Tabs } from 'expo-router/js-tabs';
import { BarraAbas, type Aba } from '../../src/componentes/BarraAbas';

export const unstable_settings = { anchor: 'mapa' };

export default function Abas() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <BarraAbas
          ativa={state.routes[state.index]!.name as Aba}
          aoTocar={(aba) => navigateToTab(state.routes.find((r) => r.name === aba)!.key)}
        />
      )}
    >
      <Tabs.Screen name="mapa" />
      <Tabs.Screen name="cafes" />
      <Tabs.Screen name="missoes" />
      <Tabs.Screen name="batalha" />
    </Tabs>
  );
}
