/** Small helpers for writing lesson pages. */
export const line = (stops, sign = '+') => ({
  type: 'line',
  stops,
  jumps: stops.slice(1).map((s, i) => `${sign}${Math.round(Math.abs(s - stops[i]) * 1000) / 1000}`),
});
export const hop = (stops, sign = '+') => ({ ...line(stops, sign), type: 'hop' });
export const steps = (...items) => ({ type: 'steps', items });
