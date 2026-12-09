import { useEffect, useState } from 'react';

/** Scale so the whole frame fits the window without scrollbars (SM-053 AC1). Never enlarges past 1. */
export function useFitScale(width: number, height: number): number {
  const compute = () => Math.min(1, window.innerWidth / width, window.innerHeight / height);
  const [scale, setScale] = useState(compute);
  useEffect(() => {
    const onResize = () => setScale(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);
  return scale;
}
