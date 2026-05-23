# GhostHub — Android APK Packaging Guide

GhostHub uses **Capacitor** to wrap the React/Vite web app into a native Android APK. The web app runs identically in browser and in the APK — no code changes are needed.

## Prerequisites (one-time setup on your local machine)

| Tool | Version | Install |
|---|---|---|
| Node.js | 18+ | nodejs.org |
| pnpm | 8+ | `npm i -g pnpm` |
| Java JDK | 17 or 21 | adoptium.net |
| Android Studio | Latest | developer.android.com/studio |
| Android SDK | API 34+ | Via Android Studio → SDK Manager |

Set environment variables:
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk     # macOS
export ANDROID_HOME=$HOME/Android/Sdk             # Linux
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

---

## Step 1 — Install Capacitor dependencies

Run this once in the `artifacts/ghosthub/` directory:

```bash
cd artifacts/ghosthub
pnpm add -D @capacitor/core @capacitor/cli @capacitor/android
```

---

## Step 2 — Build the web app

```bash
# From workspace root
pnpm --filter @workspace/ghosthub run build
```

This produces the built web assets at `artifacts/ghosthub/dist/public/` — this is the `webDir` Capacitor reads.

> **Important**: You must rebuild whenever you change the frontend code. The APK bundles the built assets, not the dev server.

---

## Step 3 — Initialize the Android platform (first time only)

```bash
cd artifacts/ghosthub
npx cap add android
```

This creates the `android/` directory with the full Android Studio project inside `artifacts/ghosthub/android/`.

---

## Step 4 — Sync web assets to Android

After every build, sync the latest assets into the Android project:

```bash
cd artifacts/ghosthub
npx cap sync android
```

Or use the convenience script:

```bash
pnpm --filter @workspace/ghosthub run cap:sync
```

---

## Step 5 — Open in Android Studio and build the APK

```bash
cd artifacts/ghosthub
npx cap open android
```

In Android Studio:

1. Wait for Gradle to sync (first time takes 2–5 minutes).
2. To build a **debug APK** (for testing): `Build → Build Bundle(s) / APK(s) → Build APK(s)`
3. To build a **release APK** (for distribution): `Build → Generate Signed Bundle / APK` → follow the signing wizard.

The debug APK will be at:
```
artifacts/ghosthub/android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Step 6 — Install on device or emulator

**USB (physical device)**:
```bash
adb install artifacts/ghosthub/android/app/build/outputs/apk/debug/app-debug.apk
```

**Emulator**: Run from Android Studio with `Run → Run 'app'`.

---

## Convenience scripts (add to ghosthub package.json)

```json
{
  "scripts": {
    "cap:sync": "npx cap sync android",
    "cap:open": "npx cap open android",
    "cap:build": "pnpm run build && npx cap sync android"
  }
}
```

---

## API connectivity in the APK

The APK bundles the built web app and makes API calls to the GhostHub backend. For the APK to work, the backend must be reachable:

### Option A — Hosted backend (recommended for distribution)
Deploy the API server (`artifacts/api-server`) to a public URL (e.g., Railway, Render, Fly.io).

Update `artifacts/ghosthub/src/` to set the API base URL to your deployed domain before building.

### Option B — Local backend (for development/testing only)
Run the API server locally (`pnpm --filter @workspace/api-server run dev`) and update `capacitor.config.ts` to point to your machine's IP:

```typescript
server: {
  url: "http://192.168.1.X:8080",   // your local IP
  cleartext: true,                   // allow HTTP (dev only)
},
```

> Remove the `server.url` field for production APKs — this forces Capacitor to use the bundled web assets instead.

---

## App configuration

| Setting | Value |
|---|---|
| App ID | `com.ghosthub.app` |
| App Name | `GhostHub` |
| Web Dir | `dist/public` |
| Min SDK | 22 (Android 5.1) |
| Target SDK | 34 (Android 14) |
| Scheme | HTTPS |

---

## PWA alternative (no APK needed)

GhostHub's web app is mobile-optimized and can be installed directly on Android as a **Progressive Web App (PWA)**:

1. Open GhostHub in Chrome on Android.
2. Tap the browser menu (⋮) → **"Add to Home screen"**.
3. The app installs with a home screen icon and runs in standalone mode (no browser chrome).

This requires no Android Studio, no APK signing, and works on iOS too. It's the fastest way to get a native-feeling app on mobile.

---

## What was done in Replit vs what needs local action

| Step | Done in Replit | Needs local machine |
|---|---|---|
| `capacitor.config.ts` created | ✅ | — |
| Cap scripts added to package.json | ✅ | — |
| Capacitor deps declared | ✅ (in package.json) | `pnpm install` to hydrate |
| `npx cap add android` | ❌ | ✅ Requires Android Studio |
| `npx cap sync android` | ❌ | ✅ After local build |
| Build APK | ❌ | ✅ Android Studio |
| Sign APK for Play Store | ❌ | ✅ Keystore + Android Studio |

**TL;DR**: Clone the repo locally, run `pnpm install`, `pnpm --filter @workspace/ghosthub run build`, `npx cap add android`, then open Android Studio.
