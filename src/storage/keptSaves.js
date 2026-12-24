/** Saves set aside on this phone while another account is signed in. The owner is an account name, or '' for a guest. */
const KEY = 'mathspark.kept.v1';

function read() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function keepSave(owner, profile) {
  window.localStorage.setItem(KEY, JSON.stringify({ ...read(), [owner]: profile }));
}

/** Returns the save and stops keeping it, or null. */
export function takeKept(owner) {
  const { [owner]: found = null, ...rest } = read();
  if (Object.keys(rest).length) window.localStorage.setItem(KEY, JSON.stringify(rest));
  else window.localStorage.removeItem(KEY);
  return found;
}
