import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aurelia.blockpuzzle',
  appName: 'AURELIA',
  webDir: 'dist',
  backgroundColor: '#43567a',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#43567a',
  },
};

export default config;
