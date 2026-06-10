import { useEffect, useState, useRef } from "react";
import type { TelemetryPoint } from "shared";

export function useTelemetry(): TelemetryPoint[] {
  const [data, setData] = useState<TelemetryPoint[]>([]);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    const worker = new Worker(
      new URL("../workers/mockWorker.js", import.meta.url),
    );

    worker.postMessage({
      type: "CONFIG",
      payload: {
        serverUrl: import.meta.env.DEV ? "http://localhost:3000/api" : "/api",
      },
    });

    workerRef.current = worker;

    const buffer: TelemetryPoint[] = [];

    worker.onmessage = (event: MessageEvent<TelemetryPoint>) => {
      const newPoint = event.data;

      buffer.push(newPoint);

      if (buffer.length > 50) {
        buffer.shift();
      }
    };

    const uiInterval = window.setInterval(() => {
      setData([...buffer]);
    }, 100);

    worker.postMessage({ type: "START" });

    return () => {
      workerRef.current?.terminate();
      window.clearInterval(uiInterval);
      workerRef.current = null;
    };
  }, []);

  return data;
}
