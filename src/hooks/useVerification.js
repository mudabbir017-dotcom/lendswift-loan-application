import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { VALIDATORS } from '../utils/validators';

// type: 'PAN' | 'AADHAAR' | 'EMAIL' | 'MOBILE'. start() runs the 1.5 s simulated API call when the format is valid.
export default function useVerification(value, type, ctx = {}) {
  const [st, setSt] = useState({ isVerifying: false, isVerified: false, error: '' });
  const t = useRef();
  const reset = useCallback(() => { clearTimeout(t.current); setSt({ isVerifying: false, isVerified: false, error: '' }); }, []);
  const start = useCallback(() => {
    clearTimeout(t.current);
    const error = VALIDATORS[type](value, ctx);
    if (error) { setSt({ isVerifying: false, isVerified: false, error }); return; }
    setSt({ isVerifying: true, isVerified: false, error: '' });
    t.current = setTimeout(() => setSt({ isVerifying: false, isVerified: true, error: '' }), 1500);
  }, [value, type, ctx.loanType]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(t.current), []);
  return { ...st, start, reset };
}
