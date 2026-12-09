import type { BusEvent } from '@scam-mesh/core';

export class Emitter {
  private handlers = new Set<(e: BusEvent) => void>();
  private presence: BusEvent | null = null;

  subscribe(handler: (e: BusEvent) => void): () => void {
    this.handlers.add(handler);
    // Late subscribers get the current presence count.
    if (this.presence) handler(this.presence);
    return () => this.handlers.delete(handler);
  }

  emit(event: BusEvent): void {
    if (event.type === 'presence') this.presence = event;
    for (const handler of this.handlers) {
      try {
        handler(event);
      } catch (error) {
        queueMicrotask(() => { throw error; });
      }
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}
