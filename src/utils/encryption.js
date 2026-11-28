const enc = new TextEncoder();
const getKey = async () => {
  const base = await crypto.subtle.importKey('raw', enc.encode(import.meta.env?.VITE_DRAFT_PASSPHRASE || 'lendswift-demo-passphrase'), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({
    name: 'PBKDF2', salt: enc.encode('lendswift-salt'), iterations: 100000, hash: 'SHA-256',
  }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};
const toB64 = (bytes) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.readAsDataURL(new Blob([bytes])); });
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const encrypt = async (text) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await getKey(), enc.encode(text)));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return toB64(out);
};
export const decrypt = async (b64) => {
  const all = fromB64(b64);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, await getKey(), all.slice(12));
  return new TextDecoder().decode(pt);
};
