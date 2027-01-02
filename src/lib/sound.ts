export type SoundKind = 'click' | 'switch' | 'lock' | 'unlock' | 'pop';

export function isSoundEnabled(): boolean {
  return false;
}

export function setSoundEnabled(_next: boolean): void {
  // Audio feedback intentionally disabled
}

export function toggleSound(): boolean {
  return false;
}

export function subscribeSound(_cb: (on: boolean) => void): () => void {
  return () => {};
}

export function playClickSound(_kind: SoundKind = 'click'): void {
  // Audio feedback intentionally disabled
}

/**
 * Spawns a subtle flat hairline ring directly at the user's click position.
 */
export function spawnClickRipple(x: number, y: number): void {
  if (typeof document === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ring = document.createElement('span');
  ring.className = 'click-ripple-burst';
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  document.body.appendChild(ring);
  window.setTimeout(() => {
    ring.remove();
  }, 420);
}
