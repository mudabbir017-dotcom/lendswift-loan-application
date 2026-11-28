export default function StepNavigation({
  idx, isReview, onPrev, onNext, onSave,
}) {
  const btn = 'min-h-[44px] rounded border border-slate-600 px-4';
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" disabled={idx === 0} onClick={onPrev} className={`${btn} disabled:opacity-50`}>Previous</button>
      <button type="button" onClick={onSave} className={btn}>Save draft</button>
      {!isReview && <button type="button" onClick={onNext} className="min-h-[44px] rounded bg-primary px-6 font-semibold text-white">Next</button>}
    </div>
  );
}
