import { createSubscriber } from 'svelte/reactivity';
import { browser } from '$app/environment';
import KV from './kv.js';

const subscribe = createSubscriber((update) => {
  window.addEventListener('kv-account', update);
  return () => window.removeEventListener('kv-account', update);
});
const read = (field, empty) => { subscribe(); return browser ? KV.account[field] : empty; };

/** KV.account, but reactive: what a component reads from here repaints it when the session or the sync changes. */
export const account = {
  get state() { return read('state', 'off'); },
  get error() { return read('error', ''); },
  get email() { return read('email', ''); },
  get lastSync() { return read('lastSync', 0); },
  prepare: () => KV.account.prepare(),
  signIn: () => KV.account.signIn(),
  emailSignIn: (email, password) => KV.account.emailSignIn(email, password),
  emailSignUp: (email, password) => KV.account.emailSignUp(email, password),
  resetPassword: (email) => KV.account.resetPassword(email),
  signOut: (options) => KV.account.signOut(options),
  proof: () => KV.account.proof(),
  remove: (options) => KV.account.remove(options),
  sync: () => KV.account.sync()
};
