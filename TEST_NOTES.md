# Test notes — diego-kali (Kali Linux, 2026-12-26)

Exports verified: all 4 zips downloaded via AI Studio Versions->Download version,
unzipped clean (44/30/85/81 files).

Web apps (neo-sentinel, command-center): Vite React TS.
- Box had no node/npm initially; nodejs+npm install via apt in progress at push time.
- Build/test results appended here after install completes (npm install + npm run build; sentinel also has src/lib/truthChain.test.ts).

Android apps (urbanip, aistudio-webapp): Kotlin/Gradle; no gradlew in export, but gradlew 9.3.1 wrappers were generated and built on Kali (JDK 21 + Android SDK 36.1).

Katana v1.7.0 present on test box (/usr/local/bin/katana). Blood 0.0.23 present (~/.blood).

## Build results (2026-12-26, node v24.24.0 / npm 12.2.3 installed via apt)
- neo-sentinel-bounty-engine: npm install --legacy-peer-deps (plain install ERESOLVE: export pins esbuild ^0.25.0, vite 8 wants ^0.27/^0.28) then `npm run build` PASSED (vite 1670 modules, dist/index.html 1.39kB, JS 322.92kB gzip 93.03kB, 2.64s). `npm run lint` (tsc --noEmit) fails only on missing vite/client types when deps absent; after install it is the typecheck step.
- osintneoai-command-center: npm install --legacy-peer-deps + `npm run build` PASSED (vite 1842 modules 16.85s + esbuild dist/server.cjs 6.8kb).
- urbanip / aistudio-webapp (Android): BUILT on Kali (see "Android build results" section).
- AI Studio WebApp + Android App: no downloadable version produced via Versions->Download (buttons absent/no-op on retry) — not in repo.
- PC/Android Control: Access restricted to txtdjdrop (osintneoai owner) — DJ share/export pending.

## Android build results (2026-12-26, JDK 21.0.13 + Android SDK 36.1 + Gradle 9.3.1)
Setup on diego-kali (DJ row 2775 sudo-yolo):
- Installed cmdline-tools, accepted licenses, installed platform-tools, platforms;android-36, platforms;android-36.1, build-tools;36.1.0 to /root/Android/Sdk.
- Installed openjdk-21-jdk-headless (Java 25 on box is JRE-only, no javac -> toolchain JAVA_COMPILER failure).
- AGP 9.1.1 requires minimum Gradle 9.3.1 (9.3.0 rejected). Wrapper generated + set to 9.3.1 for both apps (exports had no gradlew/wrapper).
- Exports' signingConfigs debugConfig expects <rootDir>/debug.keystore; generated standard Android debug keystore in each app root (gitignored, regen command: keytool -genkeypair -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 10000).

Build commands (ANDROID_HOME=/root/Android/Sdk JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64):
- urbanip-osint-scanner: ./gradlew assembleDebug -> BUILD SUCCESSFUL (39 tasks). APK 22,340,337 bytes sha256 09065ec7bc814a287eed25af6deacbc1dfdd00c3ba15da3050188fc0f48a91b0. aapt2: package com.aistudio.osintrecon.qxmpzw, label 'OSINT Recon', targetSdk 36.
- aistudio-webapp: ./gradlew assembleDebug -> BUILD SUCCESSFUL (39 tasks). APK 22,324,748 bytes sha256 b1675c25a4dce61d6034ad6c888fca76b551277ae5dc505e787407c581bec0e5. aapt2: package com.aistudio.webapp.a1d24e, label 'AI Studio WebApp', targetSdk 36. NOTE: this folder was renamed from screenshot-mui because the zip downloaded as screenshot-to-mui-react is the AI Studio WebApp (metadata name "AI Studio WebApp", app id 7d9c85dc). Screenshot to MUI React: no downloadable version found.

Unit tests: exports failed `testDebugUnitTest` because AI Studio left a stale scaffold `GreetingScreenshotTest` referencing a removed `Greeting` composable, and ExampleRobolectricTest asserted template app_name "My Application". Removed stale test file + updated app_name assertion to the real app label; both apps then BUILD SUCCESSFUL, tests: ExampleUnitTest 1/1 + ExampleRobolectricTest 1/1 (0 failures) each.
APKs are attached to GitHub release (not committed to git). Release tag: aistudio-android-20261226.

## Screenshot to MUI React / Android App resolution (2026-12-26)
- Versions panel for Screenshot to MUI React (app id 5273d6b2) shows one version (Jul 22, 8:01 PM) tied to repo 1d24eb99 (Android App repo). Its download is content-identical to the aistudio-webapp source (extracted trees match; zip bytes differ only by container metadata).
- Android App (id e633bbed) Versions panel: no version entries.
- Therefore Screenshot to MUI React and Android App share the same underlying source; no separate source to export.

## Android App source confirmation (2026-12-26)
- The Android App page (id e633bbed) references repo 1d24eb99 (same as the Screenshot to MUI React version's repo link). Android App source is the same as the aistudio-webapp source.
