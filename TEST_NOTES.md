# Test notes — diego-kali (Kali Linux, 2026-12-26)

Exports verified: all 4 zips downloaded via AI Studio Versions->Download version,
unzipped clean (44/30/85/81 files).

Web apps (neo-sentinel, command-center): Vite React TS.
- Box had no node/npm initially; nodejs+npm install via apt in progress at push time.
- Build/test results appended here after install completes (npm install + npm run build; sentinel also has src/lib/truthChain.test.ts).

Android apps (urbanip, screenshot-mui): Kotlin/Gradle, NO gradlew wrapper in export,
no Android SDK on this box — build not attempted; needs gradle dist + SDK (DJ/Neo lane or install SDK).

Katana v1.7.0 present on test box (/usr/local/bin/katana). Blood 0.0.23 present (~/.blood).

## Build results (2026-12-26, node v24.24.0 / npm 12.2.3 installed via apt)
- neo-sentinel-bounty-engine: npm install --legacy-peer-deps (plain install ERESOLVE: export pins esbuild ^0.25.0, vite 8 wants ^0.27/^0.28) then `npm run build` PASSED (vite 1670 modules, dist/index.html 1.39kB, JS 322.92kB gzip 93.03kB, 2.64s). `npm run lint` (tsc --noEmit) fails only on missing vite/client types when deps absent; after install it is the typecheck step.
- osintneoai-command-center: npm install --legacy-peer-deps + `npm run build` PASSED (vite 1842 modules 16.85s + esbuild dist/server.cjs 6.8kb).
- urbanip / screenshot-mui (Android): NOT built — exports have no gradlew wrapper and no Android SDK on this box. Java 25 present. Needs gradle-wrapper generation + SDK (DJ/Neo lane or install SDK).
- AI Studio WebApp + Android App: no downloadable version produced via Versions->Download (buttons absent/no-op on retry) — not in repo.
- PC/Android Control: Access restricted to txtdjdrop (osintneoai owner) — DJ share/export pending.
