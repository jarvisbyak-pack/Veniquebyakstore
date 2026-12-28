# JARVIS dashboard integration contract

## Current state
This repository contains the JARVIS presentation layer only. It does not create a second orchestrator, model runtime, agent framework, MCP server, or device-control service. The UI does not simulate successful commands. With the default empty gateway configuration, live commands remain disabled.

## Required verification before enabling live integration
The actual Pack AI gateway is the source of truth. Before setting endpoints in `assets/js/config.js`, inspect the live gateway implementation and confirm:
- authenticated base URL and authentication mechanism;
- health/telemetry response shape;
- overview fields for models, tools, services, agents and registered devices;
- command submission route, request schema, response schema and execution ID;
- event transport, event schema and reconnect policy;
- server-side enforcement for JARVIS personality, user permissions and device-level policy.

Do not infer that the illustrative route names below already exist.

## Adapter route placeholders
The config currently contains candidate route names only:
- `GET /api/health`
- `GET /api/jarvis/overview`
- `POST /api/jarvis/command`
- WebSocket event stream (URL supplied separately)

These are **not verified live Pack AI endpoints**. Replace them only after inspecting the actual server contracts. The browser must call the authenticated gateway; it must never invoke raw shell commands, ADB, Shizuku, or MCP tools directly.

## Personality
The Approval / Autonomous switch is presently a local presentation preference. It is not an authorization grant. When wired to JARVIS, the server must enforce the selected personality within existing permissions, OS security boundaries, and Pack Control governance. Autonomous mode must not bypass policy checks.

## Data ownership
Pack AI remains the owner of conversations, memory, agents, models, MCP servers, tools, devices, telemetry and execution history. JARVIS is the primary interface and intelligence experience over those existing services.
