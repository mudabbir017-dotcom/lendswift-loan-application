import { forwardRef } from 'react';

const RadioGroup = forwardRef(({
  legend, options, layout = 'horizontal', name, describedBy, children, ...rest
}, ref) => (
  <fieldset className="mb-3" aria-describedby={describedBy}>
    <legend className="mb-1 font-medium">{legend}</legend>
    <div className={layout === 'vertical' ? 'flex flex-col gap-2' : 'flex flex-wrap gap-3'}>
      {options.map(([v, l]) => (
        <label key={v} htmlFor={`${name}-${v}`} className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded border border-slate-400 px-3">
          <input type="radio" id={`${name}-${v}`} name={name} value={v} ref={ref} {...rest} />
          {' '}
          {l}
        </label>
      ))}
    </div>
    {children}
  </fieldset>
));
RadioGroup.displayName = 'RadioGroup';
export default RadioGroup;
