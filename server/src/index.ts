import { Hono } from "hono";
import { upgradeWebSocket, websocket } from "hono/bun";
import type { TelemetryData } from "shared";

export const app = new Hono().basePath("/api");

const PORT: number = parseInt(process.env.PORT || "3000", 10);

// In-memory buffer to store recent telemetry points
const telemetryBuffer: TelemetryData[] = [];
const MAX_BUFFER_SIZE = 200; // Keep last 200 samples

// Function to generate mock telemetry data
function generateTelemetry(): TelemetryData {
  return {
    timestamp: Date.now(),
    metrics: {
      cpu: Math.floor(Math.random() * 100),
      memory: Math.floor(Math.random() * 100),
      latency: Math.floor(Math.random() * 500),
    },
    status: Math.random() > 0.95 ? "ERROR" : "OK",
  };
}

// WebSocket endpoint
app.get(
  "/ws",
  upgradeWebSocket(() => {
    return {
      onOpen: async (_evt, ws) => {
        const rawWs = ws.raw;
        rawWs.subscribe("telemetry");
      },
      onMessage: async (_evt) => {
        console.log("Received message from client:", _evt.data);
      },
      onClose: async (_evt, ws) => {
        const rawWs = ws.raw;
        rawWs.unsubscribe("telemetry");
      },
    };
  }),
);

const server = Bun.serve({
  fetch: app.fetch,
  websocket,
});

// Generate and broadcast telemetry every 50ms
setInterval(() => {
  const data = generateTelemetry();
  // Add to buffer
  telemetryBuffer.push(data);
  if (telemetryBuffer.length > MAX_BUFFER_SIZE) {
    telemetryBuffer.shift();
  }
  server.publish("telemetry", JSON.stringify(data));
}, 50);

export default app;
