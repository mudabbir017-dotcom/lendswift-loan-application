import {
  createContext, forwardRef, useContext, useId, useMemo,
} from 'react';
import ErrorMessage from './ErrorMessage';

const Ctx = createContext({});

// Compound component: <Input id error><Input.Label/><Input.Field {...register('x')}/><Input.HelpText/><Input.Error/></Input>
function Input({
  children, error, id: given, className = '',
}) {
  const gen = useId(); const id = given || gen;
  const value = useMemo(() => ({ id, error }), [id, error]);
  return <Ctx.Provider value={value}><div className={`mb-3 ${className}`}>{children}</div></Ctx.Provider>;
}
Input.Label = function Label({ children }) { const { id } = useContext(Ctx); return <label htmlFor={id} className="mb-1 block font-medium">{children}</label>; };
Input.Field = forwardRef((props, ref) => {
  const { id, error } = useContext(Ctx);
  return <input ref={ref} id={id} aria-invalid={!!error} aria-describedby={`${id}-err ${id}-help`} {...props} className={`min-h-[44px] w-full rounded border border-slate-500 bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${props.className || ''}`} />;
});
Input.Field.displayName = 'Input.Field';
Input.HelpText = function HelpText({ children }) { const { id } = useContext(Ctx); return children ? <p id={`${id}-help`} className="text-sm text-slate-700">{children}</p> : null; };
Input.Error = function Err() { const { id, error } = useContext(Ctx); return <ErrorMessage id={`${id}-err`}>{error}</ErrorMessage>; };
export default Input;
