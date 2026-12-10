import { createContext, useContext, useEffect, useRef } from 'react';

type Handler = () => boolean;

/** Stack of in-app back handlers; the most recently registered one that returns true consumes Back. */
export class BackStack {
  private handlers: Handler[] = [];
  push(h: Handler): () => void {
    this.handlers.push(h);
    return () => {
      this.handlers = this.handlers.filter((x) => x !== h);
    };
  }
  handle(): boolean {
    for (let i = this.handlers.length - 1; i >= 0; i--) if (this.handlers[i]!()) return true;
    return false;
  }
}

export const BackContext = createContext<BackStack | null>(null);

/** Register a handler while the component is mounted; return true when Back was used for an inner step. */
export function useBackHandler(handler: Handler): void {
  const stack = useContext(BackContext);
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => stack?.push(() => ref.current()), [stack]);
}
