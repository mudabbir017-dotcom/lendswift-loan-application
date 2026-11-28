export default function ErrorMessage({ id, children }) {
  return <p id={id} role="alert" aria-live="polite" className="min-h-[1.25rem] text-sm font-medium text-danger">{children}</p>;
}
