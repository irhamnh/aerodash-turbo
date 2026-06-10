export type TelemetryMetrics = {
  cpu: number;
  memory: number;
  latency: number;
};

export type TelemetryPoint = {
  timestamp: number;
  metrics: TelemetryMetrics;
  status: "OK" | "ERROR";
  type?: "history" | "telemetry";
  data: TelemetryPoint[];
};

export interface TelemetryData {
  timestamp: number;
  metrics: {
    cpu: number;
    memory: number;
    latency: number;
  };
  status: "OK" | "ERROR";
}

export interface HealthResponse {
  status: string;
  timestamp: number;
}
