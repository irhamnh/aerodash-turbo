// mockWorker.js
export default {};
let ws: null | WebSocket = null;

self.onmessage = (e) => {
  const { payload, type } = e.data;
  if (type === "CONFIG") {
    const SERVER_URL = payload.serverUrl;
    ws = new WebSocket(`${SERVER_URL}/ws`);
  }
  if (type === "START") {
    if (!ws) return;
    ws.onopen = () => {
      console.log("Worker: WebSocket connection established with server.");
    };

    ws.onmessage = (event) => {
      console.log("Worker: Received telemetry data from server.");
      const data = JSON.parse(event.data);
      // Forward the telemetry data to the Main Thread
      self.postMessage(data);
    };

    ws.onclose = () => console.log("WebSocket closed");
    ws.onerror = (error) => console.error("WebSocket error", error);
  }
};
