import { forwardRef } from 'react';
import { fmtIN } from '../../utils/validators';

const CurrencyInput = forwardRef(({ onChange, className = '', ...rest }, ref) => (
  <input
    ref={ref}
    inputMode="numeric"
    className={`min-h-[44px] w-full rounded border border-slate-500 bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
    {...rest}
    onChange={(e) => { e.target.value = fmtIN(e.target.value); onChange?.(e); }}
  />
));
CurrencyInput.displayName = 'CurrencyInput';
export default CurrencyInput;
