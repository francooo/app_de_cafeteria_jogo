import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Bah, Café!',
  slug: 'bah-cafe',
  scheme: 'bahcafe',
  version: '0.2.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  icon: './assets/marca/icone.png',
  backgroundColor: '#faebdc',
  android: {
    package: 'br.com.bahcafe.app',
    // No GitHub Actions vem do número da execução, para permitir atualizar por cima.
    versionCode: Number(process.env.VERSION_CODE ?? 1),
    adaptiveIcon: {
      foregroundImage: './assets/marca/icone-adaptativo.png',
      backgroundColor: '#f2b714',
    },
  },
  ios: { bundleIdentifier: 'br.com.bahcafe.app', supportsTablet: false },
  web: { bundler: 'metro', output: 'single' },
  plugins: [
    'expo-router',
    'expo-font',
    // O token de sessão não vai para o backup do Google: a chave que o abre não sai do aparelho.
    ['expo-secure-store', { configureAndroidBackup: true }],
    ['expo-splash-screen', { image: './assets/marca/abertura.png', imageWidth: 220, backgroundColor: '#faebdc' }],
  ],
};

export default config;
