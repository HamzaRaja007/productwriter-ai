export function CharCounter({ value = '', max }) {
  const count = String(value || '').length;
  if (!max) {
    return (
      <span className="font-mono-counter text-xs text-slate-500">
        {count} chars
      </span>
    );
  }

  const ratio = count / max;
  const isOver = count > max;
  const isNear = !isOver && ratio >= 0.85;

  const badgeClass = isOver
    ? 'bg-red-50 text-red-700 border-red-200'
    : isNear
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <span
      className={`font-mono-counter inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${badgeClass}`}
    >
      {count}/{max}
    </span>
  );
}
