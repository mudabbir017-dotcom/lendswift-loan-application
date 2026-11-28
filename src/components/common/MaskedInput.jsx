import { forwardRef, useState } from 'react';

// Shows `display` (e.g. XXXXXX234F) when the field is not focused; reveals the real value on focus.
const MaskedInput = forwardRef(({
  display = '', as: C = 'input', onFocus, onBlur, className = '', ...rest
}, ref) => {
  const [focus, setFocus] = useState(false);
  const hide = !focus && !!display;
  return (
    <div className="relative">
      <C
        ref={ref}
        {...rest}
        className={`min-h-[44px] w-full rounded border border-slate-500 bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${hide ? 'text-transparent' : ''} ${className}`}
        onFocus={(e) => { setFocus(true); onFocus?.(e); }}
        onBlur={(e) => { setFocus(false); onBlur?.(e); }}
      />
      {hide && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono">{display}</span>}
    </div>
  );
});
MaskedInput.displayName = 'MaskedInput';
export default MaskedInput;
