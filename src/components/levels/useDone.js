import { useEffect, useRef } from 'react';

/** Tells the lesson once that an activity is finished. */
export function useDone(finished, onDone) {
  const told = useRef(false);
  useEffect(() => {
    if (finished && !told.current) {
      told.current = true;
      onDone();
    }
  }, [finished, onDone]);
}
