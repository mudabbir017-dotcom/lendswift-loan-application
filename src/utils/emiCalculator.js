import { LOAN } from './constants';
import { num } from './validators';

export const emi = (P, annualRate, n) => {
  const r = annualRate / 12 / 100;
  return (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
};
export const processingFee = (P) => Math.min(25000, Math.max(2000, P * 0.01));
export const monthlyIncome = (a) => num(a.salary) + num(a.monthlyIncome) + num(a.coIncome);

export const summarize = (a) => {
  const L = LOAN[a.loanType];
  if (!L) return null;
  const P = num(a.loanAmount); const n = Number(a.tenure);
  const e = emi(P, L.rate, n);
  const income = monthlyIncome(a);
  const rent = a.residence === 'Rented' ? num(a.rent) : 0; // rent counts towards affordability
  return {
    P, n, rate: L.rate, emi: e, total: e * n - P, fee: processingFee(P), income, rent, ratio: income ? (e + rent) / income : null,
  };
};
