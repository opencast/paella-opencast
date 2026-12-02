---
'@asicupv/paella-opencast-core': patch
'@asicupv/paella-opencast-plugins': patch
---

Adds `asOpencastPlayer(player)` to `@asicupv/paella-opencast-core`. It returns the player as an `OpencastPaellaPlayer` after checking it with `instanceof`, and throws an `Error` naming what it received otherwise.

The Opencast plugins and the default `loadConfigFunc` / `getVideoIdFunc` callbacks now use that check instead of an unchecked downcast. A plugin that genuinely needs the Opencast API (`getEvent()`, `getUrlFromOpencastServer()`, `opencastAuth`) now fails immediately with a clear message when it is handed a plain `Paella`, instead of failing later inside paella-core with a `getEvent is not a function` style error.
