/**
 * Privacy-first local build: telemetry hooks are no-ops and send zero network requests.
 */
export function track(_name: string, _data?: Record<string, string | number>): void {
  // Intentionally a no-op — MindHolt Mock runs 100% locally with zero analytics.
}

type Emitter = {
  on(evt: string, fn: (arg?: unknown) => void): () => void;
  watermarkOn(): boolean;
};

export function trackExports(_app: Emitter): () => void {
  return () => {};
}
