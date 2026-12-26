import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.blockboom.puzzle',
  appName: 'Block Boom',
  webDir: 'dist',
  backgroundColor: '#0c122c',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0c122c',
  },
};

export default config;
