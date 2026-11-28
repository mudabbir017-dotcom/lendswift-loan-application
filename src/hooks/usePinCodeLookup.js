import { useEffect, useState } from 'react';
import data from '../utils/pinCodeData.json';

export const STATES = [...new Set(Object.values(data).map((v) => v.split('|')[1]))].sort();
export const lookupPin = (pin) => {
  const r = data[pin]; if (!r) return null;
  const [city, state, postOffice] = r.split('|');
  return { city, state, postOffice };
};

// Static dataset first (instant), then the India Post directory; null means "enter city and state manually".
export const fetchPin = async (pin) => {
  const known = lookupPin(pin); if (known) return known;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: ctl.signal });
    const po = (await res.json())?.[0]?.PostOffice?.[0];
    return po ? { city: po.District, state: String(po.State).replace(/&/g, 'and'), postOffice: po.Name } : null;
  } catch { return null; } finally { clearTimeout(t); }
};

const EMPTY = {
  city: '', state: '', postOffice: '', isLoading: false, error: '',
};
export default function usePinCodeLookup(pin) {
  const [res, setRes] = useState(EMPTY);
  useEffect(() => {
    if (!/^[1-9]\d{5}$/.test(pin || '')) { setRes(EMPTY); return undefined; }
    let live = true;
    setRes((r) => ({ ...r, isLoading: true, error: '' }));
    fetchPin(pin).then((f) => { if (live) setRes(f ? { ...f, isLoading: false, error: '' } : { ...EMPTY, error: 'We could not auto-fill this PIN code. Please enter the city and state yourself' }); });
    return () => { live = false; };
  }, [pin]);
  return res;
}
