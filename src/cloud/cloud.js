import { useSyncExternalStore } from 'react';
import { createDefaultPlayerProfile } from '../engine/index.js';
import { keepSave, takeKept } from '../storage/keptSaves.js';
import { hasPlayed, joinAccount, mergeProfiles } from '../storage/mergeProfiles.js';
import { hasStoredProfile, loadPlayerProfile, savePlayerProfile } from '../storage/profileStore.js';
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
/** Only ever from an answer of the server, and never stored, so nobody can switch it on in the browser. */
let demo = false;
/** The phone knows the account but has lost the save. Nothing is sent until the whole save is back, or an empty one would replace it. */
let lostSave = false;
let switching = false; // while one account makes room for another, nothing is sent
let view = { account, status, demo };
let onNewProfile = () => {};
const listeners = new Set();

function tell() {
  view = { account, status, demo };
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
function setDemo(next) {
  if (demo === Boolean(next)) return;
  demo = Boolean(next);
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
  if (!hasStoredProfile()) lostSave = true;
  if (look || lostSave) {
    const news = await call('GET', `/api/save?have=${lostSave ? 0 : account.version}`);
    if (news.name !== account.name) throw new CloudError('signed-out'); // another tab changed the account
    setDemo(news.demo);
    if (news.gift !== account.gift) setAccount({ ...account, gift: news.gift });
    if (news.profile) {
      const here = loadPlayerProfile();
      const empty = lostSave && !hasPlayed(here) && !here.onboardingCompleted;
      takeProfile(empty ? { ...here, ...news.profile } : mergeProfiles(here, news.profile));
      setAccount({ ...account, version: news.version });
    }
    lostSave = false;
  }
  for (let tries = 0; tries < 4; tries += 1) {
    const mine = loadPlayerProfile();
    const mark = markOf(mine);
    if (mark === account.sent) return;
    try {
      const done = await call('PUT', '/api/save', { name: account.name, version: account.version, profile: forCloud(mine) });
      setAccount({ ...account, version: done.version, gift: done.gift, sent: mark });
      setDemo(done.demo);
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
  if (!CLOUD || !account || switching) return Promise.resolve(false);
  clearTimeout(timer);
  if (running) {
    again = true;
    return running;
  }
  setStatus('saving');
  running = bringTogether(look)
    .then(() => { setStatus('saved'); return true; })
    .catch((error) => {
      if (error.code === 'signed-out') setDemo(false);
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
  // Signed in or out in another tab: this one starts over, so it cannot save the wrong player's progress.
  const otherTab = (e) => { if (e.key === KEY && readAccount()?.name !== account?.name) window.location.reload(); };
  window.addEventListener('storage', otherTab);
  look();
  window.addEventListener('online', online);
  document.addEventListener('visibilitychange', look);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('storage', otherTab);
    window.removeEventListener('online', online);
    document.removeEventListener('visibilitychange', look);
  };
}

/** While developing there is no server to talk to. */
const mustBeReal = () => { if (!CLOUD) throw new CloudError('test'); };

const settle = async () => { if (running) await running; };

/** Returns the recovery code, for the login card. */
export async function signUp({ name, password, birthYear }) {
  mustBeReal();
  const code = newCode();
  const [key, codeHash] = await Promise.all([makeKey(name, password), hashCode(name, code)]);
  const mine = loadPlayerProfile();
  const made = await call('POST', '/api/signup', { name: cleanName(name), key, code: codeHash, birthYear, profile: forCloud(mine) });
  status = 'saved';
  setAccount({ name: made.name, gift: made.gift, version: made.version, sent: markOf(mine) });
  profileChanged();
  return code;
}

/** Lets nothing be sent while the account changes: the new login must never carry the old player's save. */
async function whileSwitching(work) {
  mustBeReal();
  switching = true;
  try {
    await settle();
    return await work();
  } finally {
    switching = false;
    profileChanged();
  }
}

function enter(save) {
  const before = loadPlayerProfile();
  const { settings } = before;
  const owner = account?.name ?? '';
  let mine;
  if (owner === save.name) mine = mergeProfiles(before, save.profile); // keeps what he played while signed out
  else if (!owner && !save.demo) mine = joinAccount(before, save.profile); // a guest's stars move into his account
  else {
    // Somebody else's progress: it waits on this phone, and never mixes with this account.
    if (hasPlayed(before) || before.onboardingCompleted) keepSave(owner, before);
    const kept = takeKept(save.name);
    mine = kept ? { ...mergeProfiles(kept, save.profile), settings } : { ...createDefaultPlayerProfile(), ...save.profile, settings };
  }
  status = 'saved';
  lostSave = false; // signing in brings the whole save
  demo = Boolean(save.demo);
  setAccount({ name: save.name, gift: save.gift, version: save.version, sent: null });
  takeProfile(mine);
}

/** Returns true for a demo account. */
export const signIn = ({ name, password }) =>
  whileSwitching(async () => {
    const save = await call('POST', '/api/login', { name: cleanName(name), key: await makeKey(name, password) });
    enter(save);
    return Boolean(save.demo);
  });

/** Forgot the password. Returns a new recovery code, as the old one works once. */
export const recover = ({ name, birthYear, oldCode, password }) =>
  whileSwitching(async () => {
    const code = newCode();
    const [key, codeHash, oldHash] = await Promise.all([makeKey(name, password), hashCode(name, code), hashCode(name, oldCode)]);
    enter(await call('POST', '/api/recover', { name: cleanName(name), birthYear, oldCode: oldHash, key, code: codeHash }));
    return code;
  });

/**
 * Returns false, and stays signed in, when the newest progress could not be saved first.
 * Otherwise returns the save of the guest who played here before, or null for a fresh start.
 */
export async function signOut() {
  await settle();
  if (status === 'signed-out') {
    // The server no longer knows this login, so what it did not get waits here for his next sign-in.
    const mine = loadPlayerProfile();
    if (hasPlayed(mine)) keepSave(account.name, mine);
  } else if (!(await syncNow())) return false;
  return whileSwitching(async () => {
    await call('POST', '/api/logout', {}).catch(() => {});
    demo = false;
    setAccount(null);
    return takeKept('');
  });
}

/** Removes the account and its save from the server. This phone keeps its progress. */
export async function deleteAccount(password) {
  await settle();
  await call('POST', '/api/delete', { key: await makeKey(account.name, password) });
  setAccount(null);
}
