# Test notes — diego-kali (Kali Linux, 2026-12-26)

Exports verified: all 4 zips downloaded via AI Studio Versions->Download version,
unzipped clean (44/30/85/81 files).

Web apps (neo-sentinel, command-center): Vite React TS.
- Box had no node/npm initially; nodejs+npm install via apt in progress at push time.
- Build/test results appended here after install completes (npm install + npm run build; sentinel also has src/lib/truthChain.test.ts).

Android apps (urbanip, screenshot-mui): Kotlin/Gradle, NO gradlew wrapper in export,
no Android SDK on this box — build not attempted; needs gradle dist + SDK (DJ/Neo lane or install SDK).

Katana v1.7.0 present on test box (/usr/local/bin/katana). Blood 0.0.23 present (~/.blood).
