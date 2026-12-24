import { useSyncExternalStore } from 'react';
import { joinAccount, mergeProfiles } from '../storage/mergeProfiles.js';
import { loadPlayerProfile, savePlayerProfile } from '../storage/profileStore.js';
import { cleanName, hashCode, makeKey, newCode } from './secrets.js';

/**
 * Accounts and cloud saving. The phone always saves first, and the cloud gets a copy afterwards.
 * Only a finished build has this. `npm run dev` and playtest mode never send anything, and a finished
 * build on this computer talks only to the test database on this computer.
 */
export const CLOUD = import.meta.env.PROD && typeof window !== 'undefined';

const KEY = 'mathspark.account.v1'; // { name, gift, version, sent }
const WAIT_MS = 1500;

const readAccount = () => {
  try {
    return JSON.parse(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

let account = CLOUD ? readAccount() : null;
/** 'saved' | 'saving' | 'offline' | 'signed-out' */
let status = 'saved';
let view = { account, status };
let onNewProfile = () => {};
const listeners = new Set();

function tell() {
  view = { account, status };
  listeners.forEach((fn) => fn());
}
function setAccount(next) {
  account = next;
  try {
    if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
    else window.localStorage.removeItem(KEY);
  } catch {
    // The phone has no room. He stays signed in until the game closes.
  }
  tell();
}
function setStatus(next) {
  if (status === next) return;
  status = next;
  tell();
}

export const useCloud = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => view);

/** The World 10 gift belongs to one account. While developing it is always there to look at. */
export const canSeeGift = () => !CLOUD || Boolean(account?.gift);

class CloudError extends Error {
  constructor(code, data = {}, httpStatus = 0) {
    super(code);
    Object.assign(this, { code, data, httpStatus });
  }
}

async function call(method, path, body) {
  let res;
  let data;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    });
    data = await res.json();
  } catch {
    throw new CloudError('offline');
  }
  if (!res.ok) throw new CloudError(data.error ?? 'conflict', data, res.status);
  return data;
}

/** What is worth keeping. Switches and hello cards belong to each phone. */
const forCloud = ({ settings, helloSeen, streakCheerSeen, ...rest }) => rest;

/** A short mark of a save, to see if anything changed since it was sent. */
function markOf(profile) {
  const text = JSON.stringify(forCloud(profile));
  let mark = 5381;
  for (let i = 0; i < text.length; i += 1) mark = ((mark * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}:${mark}`;
}

function takeProfile(profile) {
  savePlayerProfile(profile);
  const whole = loadPlayerProfile(); // fills in anything an older save lacks
  onNewProfile(whole);
  return whole;
}

/** Brings phone and cloud together. `look` also asks for news from other phones. */
async function bringTogether(look) {
  if (look) {
    const news = await call('GET', `/api/save?have=${account.version}`);
    if (news.gift !== account.gift) setAccount({ ...account, gift: news.gift });
    if (news.profile) {
      takeProfile(mergeProfiles(loadPlayerProfile(), news.profile));
      setAccount({ ...account, version: news.version });
    }
  }
  for (let tries = 0; tries < 4; tries += 1) {
    const mine = loadPlayerProfile();
    const mark = markOf(mine);
    if (mark === account.sent) return;
    try {
      const done = await call('PUT', '/api/save', { version: account.version, profile: forCloud(mine) });
      setAccount({ ...account, version: done.version, gift: done.gift, sent: mark });
    } catch (error) {
      if (error.httpStatus !== 409) throw error;
      // Another phone saved first. Join both, then try again on top of that one.
      takeProfile(mergeProfiles(loadPlayerProfile(), error.data.profile));
      setAccount({ ...account, version: error.data.version, gift: error.data.gift });
    }
  }
}

let running = null;
let again = false;
let timer = null;

/** Returns true when everything is safely in the cloud. */
export function syncNow(look = false) {
  if (!CLOUD || !account) return Promise.resolve(false);
  clearTimeout(timer);
  if (running) {
    again = true;
    return running;
  }
  setStatus('saving');
  running = bringTogether(look)
    .then(() => { setStatus('saved'); return true; })
    .catch((error) => {
      if (account) setStatus(error.code === 'signed-out' ? 'signed-out' : 'offline');
      return false;
    })
    .finally(() => {
      running = null;
      if (again) {
        again = false;
        profileChanged();
      }
    });
  return running;
}

/** Call after every save on the phone. It waits a moment, so a few quick changes go together. */
export function profileChanged() {
  if (!CLOUD || !account || status === 'signed-out') return;
  clearTimeout(timer);
  timer = setTimeout(syncNow, WAIT_MS);
}

/** `take` gets a joined profile when another phone has played. Returns a function that stops. */
export function startCloud(take) {
  onNewProfile = take;
  if (!CLOUD) return () => {};
  const look = () => { if (!document.hidden) syncNow(true); else if (account) syncNow(); };
  const online = () => syncNow(true);
  look();
  window.addEventListener('online', online);
  document.addEventListener('visibilitychange', look);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('online', online);
    document.removeEventListener('visibilitychange', look);
  };
}

const settle = async () => { if (running) await running; };

/** Returns the recovery code, for the login card. */
export async function signUp({ name, password, birthYear }) {
  const code = newCode();
  const [key, codeHash] = await Promise.all([makeKey(name, password), hashCode(name, code)]);
  const mine = loadPlayerProfile();
  const made = await call('POST', '/api/signup', { name: cleanName(name), key, code: codeHash, birthYear, profile: forCloud(mine) });
  status = 'saved';
  setAccount({ name: made.name, gift: made.gift, version: made.version, sent: markOf(mine) });
  profileChanged();
  return code;
}

function enter(save) {
  const before = loadPlayerProfile();
  // The same player signing in again keeps what this phone saved while signed out.
  const joined = account?.name === save.name ? mergeProfiles(before, save.profile) : joinAccount(before, save.profile);
  status = 'saved';
  setAccount({ name: save.name, gift: save.gift, version: save.version, sent: null });
  takeProfile(joined);
  syncNow();
}

export async function signIn({ name, password }) {
  await settle();
  enter(await call('POST', '/api/login', { name: cleanName(name), key: await makeKey(name, password) }));
}

/** Forgot the password. Returns a new recovery code, as the old one works once. */
export async function recover({ name, birthYear, oldCode, password }) {
  await settle();
  const code = newCode();
  const [key, codeHash, oldHash] = await Promise.all([makeKey(name, password), hashCode(name, code), hashCode(name, oldCode)]);
  enter(await call('POST', '/api/recover', { name: cleanName(name), birthYear, oldCode: oldHash, key, code: codeHash }));
  return code;
}

/** Returns false, and stays signed in, when the newest progress could not be saved first. */
export async function signOut() {
  await settle();
  if (status !== 'signed-out' && !(await syncNow())) return false;
  await call('POST', '/api/logout', {}).catch(() => {});
  setAccount(null);
  return true;
}

/** Removes the account and its save from the server. This phone keeps its progress. */
export async function deleteAccount(password) {
  await settle();
  await call('POST', '/api/delete', { key: await makeKey(account.name, password) });
  setAccount(null);
}
