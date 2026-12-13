/**
 * Configuration Expo de l'app.
 *
 * Le nom affiché vient de `src/config/brand.json` : pour renommer l'app,
 * on change ce fichier (et les identifiants ci-dessous avant la 1re publication).
 *
 * Variables d'environnement utiles (voir .env.example) :
 *   APP_VARIANT=development  → app « (dev) » installable à côté de la vraie
 *   EAS_PROJECT_ID           → rempli après `eas init`
 */
import type { ExpoConfig } from 'expo/config';

// JSON (et non .ts) : lisible directement par le chargeur de configuration d'Expo.
import brand from './src/config/brand.json';

const BRAND = brand.brand;

const IS_DEV = process.env.APP_VARIANT === 'development';

const config: ExpoConfig = {
  name: IS_DEV ? `${BRAND.name} (dev)` : BRAND.name,
  slug: BRAND.slug,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: BRAND.scheme,
  userInterfaceStyle: 'automatic',
  backgroundColor: '#FBF8F3',
  ios: {
    bundleIdentifier: IS_DEV ? `${BRAND.bundleId}.dev` : BRAND.bundleId,
    supportsTablet: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: IS_DEV ? `${BRAND.bundleId}.dev` : BRAND.bundleId,
    adaptiveIcon: {
      backgroundColor: '#5B3DF5',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // Seules les notifications locales sont utilisées : pas de permission réseau supplémentaire.
    permissions: ['android.permission.POST_NOTIFICATIONS'],
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-localization',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FBF8F3',
        image: './assets/images/splash-icon.png',
        imageWidth: 140,
        dark: { backgroundColor: '#0F0E1C', image: './assets/images/splash-icon.png' },
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/images/notification-icon.png',
        color: '#5B3DF5',
      },
    ],
  ],
  experiments: {
    typedRoutes: false,
    reactCompiler: true,
  },
  extra: {
    eas: process.env.EAS_PROJECT_ID ? { projectId: process.env.EAS_PROJECT_ID } : undefined,
  },
};

export default config;
