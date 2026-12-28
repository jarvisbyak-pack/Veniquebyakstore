# JARVIS — Pack AI command interface

A responsive JARVIS dashboard concept with a restrained orbital intelligence core, dark glass panels, operating-personality control, natural-language command surface and live-operations area.

## Current integration status
The interface is deployed as a frontend shell. It is **not connected to the live Pack AI gateway yet**. The API base URL is intentionally blank, so command execution is disabled and no fake success responses are shown.

## Structure
- `index.html` — dashboard layout
- `assets/css/jarvis.css` — responsive black / gold / emerald visual system
- `assets/js/orbit-core.js` — lightweight orbital canvas visual
- `assets/js/packai-client.js` — gateway adapter
- `assets/js/config.js` — endpoint configuration placeholders
- `docs/INTEGRATION_CONTRACT.md` — required live-contract verification

## Enable live Pack AI data
1. Inspect the actual Pack AI gateway and authenticated bridge.
2. Verify the real health, overview, command and event contracts.
3. Update `assets/js/config.js` with verified endpoints and the required authentication strategy.
4. Test health, telemetry, command lifecycle, permission denials, reconnect and error handling.
5. Do not expose gateway credentials in this static frontend. Prefer a same-origin authenticated backend/proxy.

## Deploy
GitHub Pages deploys the repository root through the workflow in `.github/workflows/pages.yml`.
