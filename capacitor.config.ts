import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ru.emkolbaski.recipes',
  appName: 'Колбасный справочник',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
