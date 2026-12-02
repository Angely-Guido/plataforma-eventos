import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.plataformaeventos.app',
    appName: 'EntráYa',
    webDir: 'dist/plataforma_eventos/browser',
    server: {
        cleartext: true,
        androidScheme: 'http',
    },
};

export default config;