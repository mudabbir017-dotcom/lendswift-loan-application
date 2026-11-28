import {
  LOAN, PURPOSES, MAX_AGE_AT_MATURITY, LOAN_TYPE_HOME, LOAN_TYPE_BUSINESS, COMPANIES,
} from '../utils/constants';
import {
  num, fmtIN, ageOn, gstMessage, mobileMessage, VALIDATORS,
} from '../utils/validators';
import { lookupPin, STATES } from '../hooks/usePinCodeLookup';

const UP = (v) => v.toUpperCase();
const DIG = (v) => v.replace(/\D/g, '');
const F = (name, label, type, o = {}) => ({
  name, label, type, req: true, ...o,
});
const NAME_RE = /^[A-Za-z. ]{2,100}$/;
const nameCheck = (v) => (NAME_RE.test(v) ? '' : 'Use 2–100 letters, spaces or periods only (no digits or special characters)');
const vf = (name, label, vtype, o = {}) => {
  const fmt = (v, a) => VALIDATORS[vtype](v, a);
  return F(name, label, 'verify', {
    vtype, flag: `${name}Verified`, fmt, check: (v, a) => fmt(v, a) || (!a[`${name}Verified`] && `Verify your ${label} before continuing`), ...o,
  });
};
const range = ([lo, hi]) => { const r = []; for (let m = lo; m <= hi; m += 12) r.push([String(m), `${m} months`]); return r; };
const pinCheck = (v) => (/^[1-9]\d{5}$/.test(v) ? '' : 'PIN code must be 6 digits and cannot start with 0');
const stateOpts = STATES.map((s) => [s, s]);
const isSalaried = (a) => a.empType === 'Salaried';
const notSalaried = (a) => !!a.empType && !isSalaried(a);
const posNum = (min, max, label) => (v) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? '' : `${label} must be between ${min} and ${max}`; };
const minInr = (min) => (v) => (num(v) >= min ? '' : `Minimum is ₹${fmtIN(min)}`);
const minLen = (n, what) => (v) => (v.length >= n ? '' : `${what} must be at least ${n} characters`);

export const coApplicantRequired = (a) => {
  const L = LOAN[a.loanType];
  return !!L && (a.loanType === LOAN_TYPE_HOME || num(a.loanAmount) > L.coAbove);
};
export const PIN_LINKS = [['pin', 'city', 'state'], ['permPin', 'permCity', 'permState'], ['bizPin', 'bizCity', 'bizState'], ['prevPin', 'prevCity', 'prevState']];

export const STEPS = [
  {
    id: 1,
    title: 'Loan details',
    fields: [
      F('loanType', 'Loan type', 'radio', { options: [['personal', 'Personal'], ['home', 'Home'], ['business', 'Business']] }),
      F('loanAmount', 'Loan amount (₹)', 'currency', {
        ac: 'off', check: (v, a) => { const L = LOAN[a.loanType]; const n = num(v); if (n < 50000) return 'Minimum loan amount is ₹50,000'; return L && n > L.max ? `Maximum for a ${L.label} loan is ₹${fmtIN(L.max)}` : ''; },
      }),
      F('tenure', 'Loan tenure', 'select', {
        options: (a) => { if (!LOAN[a.loanType]) return []; const age = ageOn(a.dob); return range(LOAN[a.loanType].ten).filter(([m]) => age == null || age + Number(m) / 12 <= MAX_AGE_AT_MATURITY); },
        check: (v, a) => { const age = ageOn(a.dob); return age != null && age + Number(v) / 12 > MAX_AGE_AT_MATURITY ? `Your age plus tenure must not exceed ${MAX_AGE_AT_MATURITY} years. Choose a shorter tenure` : ''; },
      }),
      F('purpose', 'Loan purpose', 'select', { options: (a) => (PURPOSES[a.loanType] || []).map((p) => [p, p]) }),
      F('referralCode', 'Referral code', 'text', { req: false, check: (v) => (/^[A-Za-z0-9]{6,10}$/.test(v) ? '' : 'Referral code must be 6–10 letters or digits') }),
    ],
  },
  {
    id: 2,
    title: 'Personal info',
    fields: [
      F('fullName', 'Full name (as per PAN)', 'text', { ac: 'name', check: nameCheck }),
      F('dob', 'Date of birth', 'date', {
        ac: 'bday',
        check: (v, a) => {
          const age = ageOn(v); if (age == null) return 'Enter a valid date'; if (age < 21) return `You must be at least 21 years old (you are ${age})`; if (age > 65) return 'Applicants must be 65 or younger';
          return a.tenure && age + Number(a.tenure) / 12 > MAX_AGE_AT_MATURITY ? `With this date of birth the ${a.tenure}-month tenure exceeds age ${MAX_AGE_AT_MATURITY}. Reduce the tenure in Step 1` : '';
        },
      }),
      F('gender', 'Gender', 'radio', { options: [['Male', 'Male'], ['Female', 'Female'], ['Other', 'Other']] }),
      F('marital', 'Marital status', 'select', { options: () => ['Single', 'Married', 'Divorced', 'Widowed'].map((x) => [x, x]) }),
      F('fatherName', 'Father’s name', 'text', { check: nameCheck }),
      F('motherName', 'Mother’s name', 'text', { check: nameCheck }),
      vf('email', 'Email', 'EMAIL', { ac: 'email', otp: true, help: 'We email a 6-digit code (demo code 123456)' }),
      vf('mobile', 'Mobile number', 'MOBILE', {
        ac: 'tel-national', max: 10, tf: DIG, otp: true, help: 'We SMS a 6-digit OTP (demo code 123456)',
      }),
      F('altMobile', 'Alternate mobile', 'tel', {
        req: false,
        ac: 'tel-national',
        check: (v, a) => mobileMessage(v) || (v === a.mobile ? 'Alternate mobile must differ from the primary number' : ''),
      }),
    ],
  },
  {
    id: 3,
    title: 'KYC',
    fields: [
      vf('pan', 'PAN', 'PAN', {
        pii: true, help: 'Format AAAAA9999A', max: 10, tf: UP,
      }),
      vf('aadhaar', 'Aadhaar number', 'AADHAAR', {
        pii: true, help: '12 digits', max: 12, tf: DIG,
      }),
      F('aadhaarConsent', 'I consent to LendSwift using my Aadhaar for identity verification only', 'checkbox', {
        help: 'I voluntarily provide my Aadhaar number to LendSwift for e-KYC under the Aadhaar Act, 2016 and the RBI KYC Master Directions. It is masked, stored encrypted, used only for this application and shared only with UIDAI and regulators when required.',
        check: (v) => (v ? '' : 'Aadhaar consent is required to continue'),
      }),
      F('voterId', 'Voter ID', 'text', { req: false, check: (v) => (/^[A-Z]{3}\d{7}$/.test(v.toUpperCase()) ? '' : 'Voter ID is 3 letters followed by 7 digits') }),
      F('passport', 'Passport number', 'text', {
        req: false, show: (a) => a.loanType === LOAN_TYPE_HOME && num(a.loanAmount) > 5e6, check: (v) => (/^[A-Z]\d{7}$/.test(v.toUpperCase()) ? '' : 'Passport is 1 letter followed by 7 digits'),
      }),
    ],
  },
  {
    id: 4,
    title: 'Address',
    extra: 'addressProof',
    fields: [
      F('addr1', 'Current address line 1', 'text', { ac: 'address-line1', check: (v) => (v.length >= 5 && v.length <= 200 ? '' : 'Address must be 5–200 characters') }),
      F('addr2', 'Current address line 2', 'text', { req: false, ac: 'address-line2' }),
      F('pin', 'PIN code', 'pin', { ac: 'postal-code', check: pinCheck }),
      F('city', 'City', 'text', { ac: 'address-level2' }),
      F('state', 'State', 'select', {
        options: () => stateOpts, ac: 'address-level1', warn: (v, a) => { const r = lookupPin(a.pin); return r && v && r.state !== v ? `PIN ${a.pin} belongs to ${r.state}, not ${v}` : ''; },
      }),
      F('residence', 'Residence type', 'select', { options: () => ['Owned', 'Rented', 'Company', 'Family'].map((x) => [x, x]) }),
      F('rent', 'Monthly rent (₹)', 'currency', { show: (a) => a.residence === 'Rented', check: minInr(1), help: 'Rent is included in your affordability check' }),
      F('yearsAt', 'Years at current address', 'number', { check: posNum(0, 50, 'Years') }),
      F('prevAddr1', 'Previous address line 1', 'text', { show: (a) => a.yearsAt !== '' && Number(a.yearsAt) < 1, check: minLen(5, 'Address') }),
      F('prevAddr2', 'Previous address line 2', 'text', { req: false, show: (a) => a.yearsAt !== '' && Number(a.yearsAt) < 1 }),
      F('prevPin', 'Previous PIN code', 'pin', { show: (a) => a.yearsAt !== '' && Number(a.yearsAt) < 1, check: pinCheck }),
      F('prevCity', 'Previous city', 'text', { show: (a) => a.yearsAt !== '' && Number(a.yearsAt) < 1 }),
      F('prevState', 'Previous state', 'select', { show: (a) => a.yearsAt !== '' && Number(a.yearsAt) < 1, options: () => stateOpts }),
      F('samePerm', 'Permanent address is same as current address', 'checkbox', { req: false }),
      F('permAddr1', 'Permanent address line 1', 'text', { show: (a) => !a.samePerm, keep: true, check: minLen(5, 'Address') }),
      F('permAddr2', 'Permanent address line 2', 'text', { req: false, show: (a) => !a.samePerm, keep: true }),
      F('permPin', 'Permanent PIN code', 'pin', { show: (a) => !a.samePerm, keep: true, check: pinCheck }),
      F('permCity', 'Permanent city', 'text', { show: (a) => !a.samePerm, keep: true }),
      F('permState', 'Permanent state', 'select', { show: (a) => !a.samePerm, keep: true, options: () => stateOpts }),
    ],
  },
  {
    id: 5,
    title: 'Employment',
    fields: [
      F('empType', 'Employment type', 'radio', {
        options: [['Salaried', 'Salaried'], ['Self-Employed', 'Self-employed'], ['Business Owner', 'Business owner']],
        check: (v, a) => (a.loanType === LOAN_TYPE_BUSINESS && v === 'Salaried' ? 'Business loans require a Self-employed or Business owner profile' : ''),
      }),
      F('company', 'Company name', 'text', { show: isSalaried, ac: 'organization', suggest: COMPANIES }),
      F('designation', 'Designation', 'text', { show: isSalaried, ac: 'organization-title' }),
      F('salary', 'Monthly net salary (₹)', 'currency', { show: isSalaried, pii: true, check: minInr(15000) }),
      F('experience', 'Years of experience', 'number', { check: posNum(0, 50, 'Experience') }),
      F('bizName', 'Business name', 'text', { show: notSalaried }),
      F('bizType', 'Business type', 'select', { show: notSalaried, options: () => ['Proprietorship', 'Partnership', 'Private Limited', 'LLP', 'Professional'].map((x) => [x, x]) }),
      F('turnover', 'Annual turnover (₹)', 'currency', { show: notSalaried, check: minInr(3e5) }),
      F('yearsBiz', 'Years in business', 'number', { show: notSalaried, check: posNum(2, 80, 'Years in business') }),
      F('monthlyIncome', 'Monthly income (₹)', 'currency', { show: (a) => a.empType === 'Self-Employed', pii: true, check: minInr(1) }),
      F('gst', 'GST number', 'text', { show: (a) => a.empType === 'Business Owner', check: (v) => gstMessage(v) }),
      F('bizAddr', 'Office / business address line 1', 'text', { show: notSalaried, check: minLen(5, 'Address') }),
      F('bizAddr2', 'Office / business address line 2', 'text', { req: false, show: notSalaried }),
      F('bizPin', 'Business PIN code', 'pin', { show: notSalaried, check: pinCheck }),
      F('bizCity', 'Business city', 'text', { show: notSalaried }),
      F('bizState', 'Business state', 'select', { show: notSalaried, options: () => stateOpts }),
    ],
  },
  {
    id: 6,
    title: 'Co-applicant & guarantor',
    active: coApplicantRequired,
    extra: 'coSignature',
    fields: [
      F('coName', 'Co-applicant name', 'text', { check: nameCheck }),
      F('relationship', 'Relationship', 'select', { options: (a) => (a.marital === 'Married' ? ['Spouse', 'Parent', 'Sibling', 'Business Partner'] : ['Parent', 'Sibling', 'Spouse', 'Business Partner']).map((x) => [x, x]) }),
      vf('coPan', 'Co-applicant PAN', 'PAN', {
        pii: true, max: 10, tf: UP,
      }),
      F('coIncome', 'Co-applicant monthly income (₹)', 'currency', { pii: true, check: minInr(1) }),
      F('spouseName', 'Spouse name', 'text', { show: (a) => a.marital === 'Married', check: nameCheck }),
      F('spouseMobile', 'Spouse mobile number', 'tel', { show: (a) => a.marital === 'Married', ac: 'tel-national', check: mobileMessage }),
      F('coConsent', 'Co-applicant consents to being a co-borrower (signature below)', 'checkbox', { check: (v) => (v ? '' : 'Co-applicant consent is required') }),
    ],
  },
  {
    id: 7, title: 'Documents & e-signature', custom: 'docs', fields: [],
  },
  {
    id: 8, title: 'Review & submit', custom: 'review', fields: [],
  },
];

export const ALL_FIELDS = STEPS.flatMap((s) => s.fields);
export const DEFAULTS = {
  ...Object.fromEntries(ALL_FIELDS.map((f) => [f.name, f.type === 'checkbox' ? false : ''])),
  panVerified: false,
  emailVerified: false,
  mobileVerified: false,
  aadhaarVerified: false,
  coPanVerified: false,
  docs: {},
  signature: '',
  coSignature: '',
};

export const ADDRESS_DOC = {
  key: 'addressProof', label: 'Address proof', types: ['pdf', 'jpg', 'png'], mb: 5, min: 1, max: 3,
};
export const DOCS = (a) => {
  const sal = a.empType === 'Salaried';
  return [
    ADDRESS_DOC,
    {
      key: 'pan', label: 'PAN card copy', types: ['pdf', 'jpg', 'png'], mb: 5, min: a.panVerified ? 0 : 1, max: 3,
    },
    {
      key: 'aadhaar', label: 'Aadhaar card (front + back)', types: ['pdf', 'jpg', 'png'], mb: 5, min: 2, max: 3,
    },
    sal && {
      key: 'salary', label: 'Salary slips (last 3 months)', types: ['pdf'], mb: 5, min: 3, max: 3,
    },
    {
      key: 'bank', label: 'Bank statements (last 6 months)', types: ['pdf'], mb: 10, min: 1, max: 3,
    },
    a.empType && !sal && {
      key: 'itr', label: 'ITR (last 2 years)', types: ['pdf'], mb: 5, min: 2, max: 3,
    },
    a.loanType === LOAN_TYPE_HOME && {
      key: 'property', label: 'Property documents', types: ['pdf'], mb: 10, min: 1, max: 3,
    },
    a.loanType === LOAN_TYPE_BUSINESS && {
      key: 'bizReg', label: 'Business registration certificate', types: ['pdf'], mb: 5, min: 1, max: 3,
    },
    a.loanType === LOAN_TYPE_BUSINESS && {
      key: 'gstRet', label: 'GST returns (last 4 quarters)', types: ['pdf'], mb: 5, min: 3, max: 3,
    },
    {
      key: 'photo', label: 'Passport-size photograph', types: ['jpg', 'png'], mb: 2, min: 1, max: 1,
    },
  ].filter(Boolean);
};
export const docErrors = (a) => {
  const e = DOCS(a).filter((d) => (a.docs?.[d.key]?.length || 0) < d.min).map((d) => `${d.label}: upload at least ${d.min}`);
  return a.signature ? e : [...e, 'E-signature is required'];
};
