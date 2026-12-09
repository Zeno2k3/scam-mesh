import { useEffect, useState } from 'react';

export const MAX_SCALE = 1.5;

/** Scale so the whole frame fits the window without scrollbars (SM-053 AC1). Grows up to MAX_SCALE on big screens so text stays readable from the back of a room. */
export function useFitScale(width: number, height: number): number {
  const compute = () => Math.min(MAX_SCALE, window.innerWidth / width, window.innerHeight / height);
  const [scale, setScale] = useState(compute);
  useEffect(() => {
    const onResize = () => setScale(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);
  return scale;
}
