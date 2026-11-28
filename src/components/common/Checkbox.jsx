import { forwardRef } from 'react';

const Checkbox = forwardRef(({ label, id, ...rest }, ref) => (
  <label htmlFor={id} className="flex min-h-[44px] cursor-pointer items-start gap-2">
    <input type="checkbox" id={id} ref={ref} className="mt-1 h-5 w-5" {...rest} />
    {' '}
    <span>{label}</span>
  </label>
));
Checkbox.displayName = 'Checkbox';
export default Checkbox;
