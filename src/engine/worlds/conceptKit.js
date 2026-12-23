/** Small helpers for writing lesson pages. */
export const line = (stops, sign = '+') => ({
  type: 'line',
  stops,
  jumps: stops.slice(1).map((s, i) => `${sign}${Math.abs(s - stops[i])}`),
});
export const hop = (stops, sign = '+') => ({ ...line(stops, sign), type: 'hop' });
export const steps = (...items) => ({ type: 'steps', items });
