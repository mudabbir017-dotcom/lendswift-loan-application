import { forwardRef } from 'react';

const CLS = 'min-h-[44px] w-full rounded border border-slate-500 bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';
// variant 'native' = <select>; 'datalist' = searchable combobox (input + datalist). Works with register() or value/onChange.
const Select = forwardRef(({ options = [], variant = 'native', ...rest }, ref) => {
  if (variant === 'datalist') {
    return (
      <>
        <input ref={ref} list={`${rest.id}-list`} className={CLS} {...rest} />
        <datalist id={`${rest.id}-list`}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</datalist>
      </>
    );
  }
  return (
    <select ref={ref} className={CLS} {...rest}>
      <option value="">Select…</option>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
});
Select.displayName = 'Select';
export default Select;
