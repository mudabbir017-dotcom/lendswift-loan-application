import { useEffect, useState } from 'react';
import Input from './Input';
import ErrorMessage from './ErrorMessage';
import Select from './Select';
import RadioGroup from './RadioGroup';
import Checkbox from './Checkbox';
import CurrencyInput from './CurrencyInput';
import MaskedInput from './MaskedInput';
import useVerification from '../../hooks/useVerification';
import { mask } from '../../utils/validators';

const DEMO_OTP = '123456';

export default function Field({
  f, form, all, extra,
}) {
  const {
    register, formState: { errors }, setValue, getValues, clearErrors,
  } = form;
  const err = errors[f.name]?.message; const id = f.name; const r = register(f.name);
  const val = all[f.name];
  const ver = useVerification(val, f.vtype || 'EMAIL', { loanType: all.loanType });
  const [otpMsg, setOtpMsg] = useState('');
  useEffect(() => { if (ver.isVerified && !f.otp) { setValue(f.flag, true); clearErrors(f.name); } }, [ver.isVerified]); // eslint-disable-line react-hooks/exhaustive-deps
  const opts = typeof f.options === 'function' ? f.options(all) : f.options;
  const label = `${f.label} ${f.req ? '(required)' : '(optional)'}`;
  const common = {
    id, 'aria-invalid': !!err, 'aria-describedby': `${id}-err ${id}-help`, autoComplete: f.ac, ...r,
  };
  const warn = f.warn?.(val, all);
  const warnEl = warn && (
  <p role="status" className="text-sm font-medium text-amber-800">
    ⚠
    {warn}
  </p>
  );

  if (f.type === 'radio') {
    return (
      <RadioGroup legend={label} options={opts} name={id} describedBy={`${id}-err`} {...r}>
        {warnEl}
        {extra}
        <ErrorMessage id={`${id}-err`}>{err}</ErrorMessage>
      </RadioGroup>
    );
  }
  if (f.type === 'checkbox') {
    return (
      <div className="mb-3">
        <Checkbox label={label} {...common} />
        {f.help && <p id={`${id}-help`} className="text-sm text-slate-700">{f.help}</p>}
        <ErrorMessage id={`${id}-err`}>{err}</ErrorMessage>
      </div>
    );
  }

  let control;
  if (f.type === 'select') control = <Select options={opts} {...common} />;
  else if (f.type === 'currency') control = f.pii ? <MaskedInput as={CurrencyInput} display={mask(String(val).replace(/\D/g, ''))} {...common} /> : <CurrencyInput {...common} />;
  else if (f.type === 'verify') {
    control = (
      <MaskedInput
        {...common}
        display={f.pii ? mask(val) : ''}
        autoComplete={f.ac || 'off'}
        maxLength={f.max}
        onChange={(e) => { e.target.value = f.tf ? f.tf(e.target.value) : e.target.value; setValue(f.flag, false); ver.reset(); setOtpMsg(''); r.onChange(e); }}
        onBlur={(e) => { const v = e.target.value; if (!v || f.fmt(v, getValues())) { r.onBlur(e); return; } ver.start(); }}
      />
    );
  } else {
    const t = { pin: 'text', number: 'number', date: 'date' }[f.type] || f.type;
    control = (
      <>
        <Input.Field
          {...common}
          type={t}
          list={f.suggest ? `${id}-list` : undefined}
          inputMode={f.type === 'pin' || f.type === 'tel' ? 'numeric' : undefined}
          maxLength={f.type === 'pin' ? 6 : f.type === 'tel' ? 10 : undefined}
          max={f.type === 'date' ? new Date().toISOString().slice(0, 10) : undefined}
        />
        {f.suggest && <datalist id={`${id}-list`}>{f.suggest.map((c) => <option key={c} value={c} />)}</datalist>}
      </>
    );
  }
  return (
    <Input id={id} error={err}>
      <Input.Label>{label}</Input.Label>
      {control}
      <div aria-live="polite">
        {ver.isVerifying && <p className="text-sm text-slate-700">{f.otp ? 'Sending code…' : 'Verifying…'}</p>}
        {f.type === 'verify' && all[f.flag] && <p className="text-sm font-semibold text-green-800">✔ Verified</p>}
      </div>
      {f.otp && ver.isVerified && !all[f.flag] && (
        <div className="mt-1 rounded border border-slate-300 p-2">
          <label htmlFor={`${id}-otp`} className="block text-sm">
            Enter the 6-digit code sent to you (demo code:
            {DEMO_OTP}
            )
          </label>
          <input
            id={`${id}-otp`}
            inputMode="numeric"
            maxLength={6}
            className="min-h-[44px] rounded border border-slate-500 px-3"
            onChange={(e) => {
              const c = e.target.value.replace(/\D/g, '');
              if (c === DEMO_OTP) { setValue(f.flag, true); clearErrors(f.name); setOtpMsg(''); } else if (c.length === 6) setOtpMsg('Incorrect code. Check the code and try again');
            }}
          />
          <button type="button" className="ml-2 min-h-[44px] px-2 text-primary underline" onClick={() => ver.start()}>Resend code</button>
          {otpMsg && <p role="alert" className="text-sm font-medium text-danger">{otpMsg}</p>}
        </div>
      )}
      <Input.HelpText>{f.help}</Input.HelpText>
      {warnEl}
      {extra}
      <Input.Error />
    </Input>
  );
}
