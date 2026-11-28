export default function ProgressBar({ steps, idx }) {
  const cur = steps[idx];
  return (
    <nav aria-label={`Progress: step ${idx + 1} of ${steps.length}, ${cur.title}`} className="my-3">
      <div role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={idx + 1} aria-label={`Step ${idx + 1} of ${steps.length}: ${cur.title}`} className="h-3 rounded bg-slate-300">
        <div className="h-3 rounded bg-primary transition-all" style={{ width: `${((idx + 1) / steps.length) * 100}%` }} />
      </div>
      <p className="mt-1 text-sm">
        Step
        {idx + 1}
        {' '}
        of
        {steps.length}
        :
        <strong>{cur.title}</strong>
        {' '}
        (
        {Math.round((idx / steps.length) * 100)}
        % complete)
      </p>
      <ol className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {steps.map((s, i) => (
          <li key={s.id} aria-current={i === idx ? 'step' : undefined} className={i === idx ? 'font-bold text-primary' : i < idx ? 'text-green-800' : 'text-slate-700'}>
            {i < idx ? '✔ ' : `${i + 1}. `}
            {s.title}
          </li>
        ))}
      </ol>
    </nav>
  );
}
