import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
  History as HistoryIcon,
  AlertCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { CopyButton } from '../components/CopyButton';
import { Toast } from '../components/Toast';

export function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [toneFilter, setToneFilter] = useState('');
  const [langFilter, setLangFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getHistory({
        q: query,
        tone: toneFilter,
        language: langFilter,
      });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  }, [query, toneFilter, langFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchHistory]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await api.deleteHistory(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
      if (expandedId === id) setExpandedId(null);
      showToast('Generation deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete generation.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Generation History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search, inspect, copy, or remove your saved SEO product descriptions.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, category, title, or tag..."
            aria-label="Search generation history"
            className="min-h-[42px] w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={toneFilter}
            onChange={(e) => setToneFilter(e.target.value)}
            aria-label="Filter by tone"
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
          >
            <option value="">All tones</option>
            <option value="premium">Premium</option>
            <option value="friendly">Friendly</option>
            <option value="playful">Playful</option>
            <option value="technical">Technical</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            aria-label="Filter by language"
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
          >
            <option value="">All languages</option>
            <option value="English">English</option>
            <option value="Urdu">Urdu</option>
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" aria-hidden="true" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <HistoryIcon className="mb-3 h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">No generations found</h2>
          <p className="mt-1 text-sm text-slate-500">
            {query || toneFilter || langFilter
              ? 'Try clearing your search or filters.'
              : 'Generate your first product description to see it saved here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const isExpanded = expandedId === item._id;
            const isRtl = item.input?.language === 'Urdu';
            return (
              <article
                key={item._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {item.input?.productName}
                      </h2>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 capitalize">
                        {item.input?.tone}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {item.input?.language}
                      </span>
                      {item.source === 'bulk' && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          Bulk CSV
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-indigo-700">
                      {item.output?.seoTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                      {item.input?.category ? ` • ${item.input.category}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item._id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          <span>View Details</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      disabled={deletingId === item._id}
                      aria-label={`Delete ${item.input?.productName}`}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer disabled:opacity-50"
                    >
                      {deletingId === item._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div
                    dir={isRtl ? 'rtl' : 'ltr'}
                    className={`mt-5 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2 ${
                      isRtl ? 'font-urdu text-right' : ''
                    }`}
                  >
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">
                          Meta Description
                        </span>
                        <CopyButton text={item.output?.metaDescription} />
                      </div>
                      <p className="text-sm text-slate-800">{item.output?.metaDescription}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">
                          Image Alt Text
                        </span>
                        <CopyButton text={item.output?.imageAltText} />
                      </div>
                      <p className="text-sm text-slate-800">{item.output?.imageAltText}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 md:col-span-2">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">
                          Short &amp; Long Description
                        </span>
                        <CopyButton
                          text={`${item.output?.shortDescription}\n\n${item.output?.longDescription}`}
                        />
                      </div>
                      <p className="text-sm font-medium text-slate-900">
                        {item.output?.shortDescription}
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                        {item.output?.longDescription}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">
                          5 Bullet Points
                        </span>
                        <CopyButton
                          text={(item.output?.bulletPoints || []).map((b) => `• ${b}`).join('\n')}
                        />
                      </div>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {(item.output?.bulletPoints || []).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">Tags</span>
                        <CopyButton text={(item.output?.tags || []).join(', ')} />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(item.output?.tags || []).map((tag, i) => (
                          <span
                            key={i}
                            className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
