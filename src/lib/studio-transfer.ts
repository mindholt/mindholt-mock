/** MindHolt Studio bridge v1. Also shipped with the standalone Image build. */
const peers: Record<string, string> = {
  "https://mock.mindholt.com": "https://img.mindholt.com",
  "https://img.mindholt.com": "https://mock.mindholt.com",
  "http://127.0.0.1:15434": "http://127.0.0.1:15430",
  "http://127.0.0.1:15430": "http://127.0.0.1:15434",
  "http://127.0.0.1:15433": "http://127.0.0.1:15432",
  "http://127.0.0.1:15432": "http://127.0.0.1:15433",
};
const ready = "mindholt:image:ready:1";
const payload = "mindholt:image:file:1";
const timeout = 45000;

export function transferable(file: unknown): file is File {
  return (
    file instanceof File &&
    file.size > 0 &&
    file.size <= 32 * 1024 * 1024 &&
    ["image/jpeg", "image/png", "image/webp"].includes(file.type)
  );
}

async function matchesFormat(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (file.type === "image/png") return header.startsWith("\x89PNG\r\n\x1a\n");
  if (file.type === "image/jpeg") return header.startsWith("\xff\xd8\xff");
  return header.startsWith("RIFF") && header.slice(8) === "WEBP";
}

// Open synchronously on click. Wait for both the receiver and any async rendering.
export function sendImage(hash: "#image-studio" | "#mock", render: () => Promise<File>) {
  return new Promise<void>((resolve, reject) => {
    const origin = peers[location.origin];
    if (!origin) return reject(new Error("origin"));
    const peer = window.open(`${origin}/${hash}`, "_blank");
    if (!peer) return reject(new Error("blocked"));
    let file: File | undefined;
    let connected = false;
    let sent = false;
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => finish("timeout"), timeout);

    function finish(error?: string) {
      window.clearTimeout(timer);
      window.removeEventListener("message", onReady);
      window.removeEventListener("pagehide", onLeave);
      channel.port1.close();
      file = undefined;
      sent = true;
      if (error) reject(new Error(error));
      else resolve();
    }
    function onLeave() {
      finish("cancelled");
    }
    function dispatch() {
      if (!file || !connected || sent) return;
      sent = true;
      channel.port1.onmessage = (e) => finish(e.data === "ok" ? undefined : "rejected");
      peer!.postMessage({ type: payload, file }, origin!, [channel.port2]);
    }
    function onReady(event: MessageEvent) {
      if (event.origin !== origin || event.source !== peer || event.data !== ready) return;
      connected = true;
      dispatch();
    }
    window.addEventListener("message", onReady);
    window.addEventListener("pagehide", onLeave);
    render()
      .then((result) => {
        if (!transferable(result)) return finish("file");
        file = result;
        dispatch();
      })
      .catch((cause) => {
        console.error("Image export failed", cause);
        finish("render");
      });
  });
}

export function receiveImage(
  hash: string,
  accept: (file: File) => Promise<boolean>,
  onFailure: () => void,
) {
  const origin = peers[location.origin];
  const parent: Window | null = window.opener;
  if (!origin || !parent || location.hash !== hash || location.pathname !== "/") return;
  function stop() {
    window.clearTimeout(timer);
    window.removeEventListener("message", receive);
    window.removeEventListener("pagehide", stop);
  }
  function receive(event: MessageEvent) {
    if (event.origin !== origin || event.source !== parent || event.data?.type !== payload) return;
    const port = event.ports[0];
    if (!port) return;
    stop();
    window.opener = null;
    history.replaceState(history.state, "", location.pathname + location.search);
    const file: unknown = event.data.file;
    const respond = (accepted: boolean) => {
      port.postMessage(accepted ? "ok" : "error");
      port.close();
      if (!accepted) onFailure();
    };
    if (!transferable(file)) return respond(false);
    matchesFormat(file)
      .then((valid) => valid && accept(file))
      .then(respond, (error) => {
        console.error("Image import failed", error);
        respond(false);
      });
  }
  const timer = window.setTimeout(() => {
    stop();
    window.opener = null;
    onFailure();
  }, timeout);
  window.addEventListener("message", receive);
  window.addEventListener("pagehide", stop);
  parent.postMessage(ready, origin);
  return stop;
}
