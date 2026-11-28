import { describe, it, expect } from 'vitest';
import { verhoeffValid, verhoeffCheckDigit, panMessage } from './validators';
import { emi } from './emiCalculator';

describe('validators', () => {
  it('accepts a Verhoeff-valid number and rejects a tampered one', () => {
    const base = '23456789012'; const ok = base + verhoeffCheckDigit(base);
    expect(verhoeffValid(ok)).toBe(true);
    expect(verhoeffValid(ok.slice(0, 11) + ((+ok[11] + 1) % 10))).toBe(false);
  });
  it('gives the specific PAN 4th-character error', () => {
    expect(panMessage('ABCDE1234F', 'personal')).toMatch(/4th character must indicate entity type/);
    expect(panMessage('ABCPE1234F', 'personal')).toBe('');
  });
  it('computes EMI', () => { expect(Math.round(emi(100000, 12, 12))).toBe(8885); });
});
