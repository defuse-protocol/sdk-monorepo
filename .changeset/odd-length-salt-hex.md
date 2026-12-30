---
"@defuse-protocol/intents-sdk": patch
---

Fix `fetchSalt` failing on contract salts whose hex form has a leading zero dropped (for example `25281b3`).
