// Configure only after verifying the live Pack AI gateway contract.
// Leave apiBase empty until the authenticated gateway URL and routes are confirmed.
export const CONFIG = Object.freeze({
  apiBase: "",
  websocketUrl: "",
  requestTimeoutMs: 12000,
  endpoints: Object.freeze({
    health: "/api/health",
    overview: "/api/jarvis/overview",
    command: "/api/jarvis/command",
    events: "/api/jarvis/events"
  })
});
