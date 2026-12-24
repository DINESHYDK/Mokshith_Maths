/** The password never leaves the phone. These make what is sent instead (see worker/index.js). */
const ROUNDS = 600_000;
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // none that look alike: no I, L, O, 0 or 1

const text = (s) => new TextEncoder().encode(s);
const hex = (bits) => [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const cleanName = (name) => name.trim().toLowerCase();
export const cleanCode = (code) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** About a second on a phone, and that is the point: guessing is slow too. */
export async function makeKey(name, password) {
  const base = await crypto.subtle.importKey('raw', text(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text(`gully-maths:${cleanName(name)}`), iterations: ROUNDS }, base, 256));
}

/** ':' cannot be in a player's name, so a coach's key never matches a player's. */
export const makeCoachKey = (name, password) => makeKey(`coach:${cleanName(name)}`, password);

/** Twelve random letters, like K7QM-4XPA-9RTW. Far too many to guess. */
export function newCode() {
  let code = '';
  while (code.length < 12) {
    const n = crypto.getRandomValues(new Uint8Array(1))[0];
    if (n < 248) code += LETTERS[n % LETTERS.length]; // 248 is 8 times 31, so every letter is as likely
  }
  return code.match(/.{4}/g).join('-');
}

export const hashCode = async (name, code) => hex(await crypto.subtle.digest('SHA-256', text(`${cleanName(name)}|${cleanCode(code)}`)));
