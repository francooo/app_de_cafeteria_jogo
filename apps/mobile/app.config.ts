import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Bah, Café!',
  slug: 'bah-cafe',
  scheme: 'bahcafe',
  version: '1.1.0',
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
    ['expo-router', { sitemap: false }],
    'expo-font',
    // O token de sessão não vai para o backup do Google: a chave que o abre não sai do aparelho.
    ['expo-secure-store', { configureAndroidBackup: true }],
    ['expo-local-authentication', { faceIDPermission: 'Use o rosto para entrar no Bah, Café!' }],
    ['expo-location', {
      locationWhenInUsePermission: 'O Bah, Café! mostra os cafés à sua volta e confirma a visita na hora do check-in.',
      locationAlwaysAndWhenInUsePermission: false,
      locationAlwaysPermission: false,
    }],
    ['expo-splash-screen', { image: './assets/marca/abertura.png', imageWidth: 220, backgroundColor: '#faebdc' }],
  ],
};

export default config;
