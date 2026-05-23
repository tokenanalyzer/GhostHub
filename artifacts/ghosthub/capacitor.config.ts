import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.ghosthub.app",
  appName: "GhostHub",
  webDir: "dist/public",
  server: {
    androidScheme: "https",
  },
  android: {
    backgroundColor: "#f9fafb",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: "#6366f1",
      showSpinner: false,
      androidSpinnerStyle: "small",
      iosSpinnerStyle: "small",
    },
  },
};

export default config;
