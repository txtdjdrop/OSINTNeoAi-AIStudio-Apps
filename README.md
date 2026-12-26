# OSINTNeoAi AI Studio Apps (exports)

Exported 2026-12-26 by OpenCode-Kali (txtdjdrop session) from Google AI Studio
Build apps via Versions -> Download version. Source of truth stays AI Studio
(osintneoai); this repo is the GitHub landing + Linux test copy.
DJ/Neo: mirror into Tonypost949 repos as needed (Control pair pending share/export).

Apps:
- neo-sentinel-bounty-engine/ — Vite React TS (truth chain, merkle, tests)
- osintneoai-command-center/ — Vite React TS + Express server
- urbanip-osint-scanner/ — Android Kotlin/Gradle (no gradlew in export)
- aistudio-webapp/ — Android Kotlin/Gradle (built on Kali; this source arrived via the zip originally named screenshot-to-mui-react; metadata name "AI Studio WebApp" id 7d9c85dc)

Not exported (no downloadable version found): Android App (scaffold)
(Screenshot to MUI React has no downloadable version; the zip named screenshot-to-mui-react is actually the AI Studio WebApp.)
(scaffold), PC Control + Android Control (osintneoai-owned, Access restricted
to txtdjdrop — DJ to share/export from owner session).

See TEST_NOTES.md for Kali test status. No secrets in this repo.

## Screenshot to MUI React / Android App resolution (2026-12-26)
- The AI Studio Versions panel for Screenshot to MUI React shows one version (Jul 22, 8:01 PM) whose linked repo is `https://ai.studio/apps/1d24eb99-3bbd-41f5-846f-2557784c21f9` (the Android App repo).
- The downloaded zip for that version is content-identical to the existing `aistudio-webapp` source (extracted trees match; zip bytes differ only by container metadata).
- The Android App's Versions panel shows no version entries.
- Conclusion: Screenshot to MUI React and Android App share the same underlying source (repo 1d24eb99); no separate source exists.

## Android App source confirmation (2026-12-26)
- The Android App page (id e633bbed) also references repo `https://ai.studio/apps/1d24eb99-3bbd-41f5-846f-2557784c21f9` (same as the Screenshot to MUI React version). Therefore the Android App source is the same as the exported `aistudio-webapp` source; no separate source exists.
