import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aurelia.blockpuzzle',
  appName: 'AURELIA',
  webDir: 'dist',
  backgroundColor: '#07090f',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#07090f',
  },
};

export default config;
