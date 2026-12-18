export type InspectorJumpTarget = "background" | "frame";

const EVENT = "mindholt-inspector-jump";

export function requestInspectorJump(target: InspectorJumpTarget): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<InspectorJumpTarget>(EVENT, { detail: target }));
}

export function onInspectorJump(
  handler: (target: InspectorJumpTarget) => void,
): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onJump = (event: Event) => {
    handler((event as CustomEvent<InspectorJumpTarget>).detail);
  };
  window.addEventListener(EVENT, onJump);
  return () => window.removeEventListener(EVENT, onJump);
}
