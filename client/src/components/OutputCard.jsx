import { RefreshCw, Loader2 } from 'lucide-react';
import { CopyButton } from './CopyButton';
import { CharCounter } from './CharCounter';

export function OutputCard({
  title,
  subtitle,
  value,
  maxChars,
  isList = false,
  isTags = false,
  isRtl = false,
  onRegenerate,
  regenerating = false,
}) {
  const copyText = Array.isArray(value)
    ? isTags
      ? value.join(', ')
      : value.map((item) => `• ${item}`).join('\n')
    : String(value || '');

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {!Array.isArray(value) && <CharCounter value={copyText} max={maxChars} />}
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={regenerating}
              aria-label={`Regenerate ${title}`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              {regenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{regenerating ? 'Writing...' : 'Regenerate'}</span>
            </button>
          )}
          <CopyButton text={copyText} label="Copy" />
        </div>
      </div>

      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`rounded-xl bg-slate-50 p-3.5 text-sm text-slate-800 ${
          isRtl ? 'font-urdu text-right' : 'leading-relaxed'
        }`}
      >
        {isList && Array.isArray(value) ? (
          <ul className="space-y-2">
            {value.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : isTags && Array.isArray(value) ? (
          <div className="flex flex-wrap gap-2">
            {value.map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : (
          <p className="whitespace-pre-line">{copyText}</p>
        )}
      </div>
    </section>
  );
}
