import { LOAN_TYPE_BUSINESS } from './constants';

const D = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]];
const P = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]];
const INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

export const verhoeffValid = (s) => [...String(s)].reverse().reduce((c, x, i) => D[c][P[i % 8][+x]], 0) === 0;
export const verhoeffCheckDigit = (s) => INV[[...String(s)].reverse().reduce((c, x, i) => D[c][P[(i + 1) % 8][+x]], 0)];

export const num = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
export const fmtIN = (v) => (v === '' || v == null ? '' : new Intl.NumberFormat('en-IN').format(num(v)));
export const mask = (v) => (v ? `${'X'.repeat(Math.max(0, String(v).length - 4))}${String(v).slice(-4)}` : '');

export const ageOn = (dob, now = new Date()) => {
  const b = new Date(dob);
  if (Number.isNaN(b.getTime())) return null;
  let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a -= 1;
  return a;
};

const ENTITY = {
  P: 'Individual', C: 'Company', H: 'HUF', A: 'AOP', B: 'BOI', G: 'Government', J: 'Artificial Juridical Person', L: 'Local Authority', F: 'Firm', T: 'Trust',
};

export const panMessage = (v, loanType) => {
  const s = String(v || '').toUpperCase();
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(s)) return 'PAN must be 10 characters in format AAAAA9999A';
  if (!ENTITY[s[3]]) return 'PAN 4th character must indicate entity type (P for Individual, C for Company, etc.)';
  const ok = loanType === LOAN_TYPE_BUSINESS ? 'PCF' : 'P';
  if (!ok.includes(s[3])) return `For this loan type the PAN 4th character must be ${ok.split('').join(' or ')}`;
  return '';
};
export const aadhaarMessage = (v) => {
  const s = String(v || '');
  if (!/^\d{12}$/.test(s)) return 'Aadhaar must be exactly 12 digits';
  return verhoeffValid(s) ? '' : 'Aadhaar checksum is invalid. Re-check the last digit';
};
export const gstMessage = (v) => (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(v || '').toUpperCase())
  ? '' : 'GSTIN must be 15 characters: 2-digit state code, 10-character PAN, entity digit, Z, checksum');

export const emailMessage = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || '') ? '' : 'Enter an email like name@example.com');
export const mobileMessage = (v) => (/^[6-9]\d{9}$/.test(v || '') ? '' : 'Mobile must be 10 digits starting with 6, 7, 8 or 9');
export const VALIDATORS = {
  PAN: (v, a = {}) => panMessage(v, a.loanType),
  AADHAAR: (v) => aadhaarMessage(v),
  EMAIL: (v) => emailMessage(v),
  MOBILE: (v) => mobileMessage(v),
};
