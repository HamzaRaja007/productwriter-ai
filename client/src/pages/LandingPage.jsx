import { Link } from 'react-router-dom';
import {
  Sparkles,
  Image as ImageIcon,
  Languages,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: ImageIcon,
    title: 'AI Vision Product Reading',
    description:
      'Upload a product photo and Gemini Vision automatically detects materials, colors, finishes, and design details.',
  },
  {
    icon: Sparkles,
    title: 'Complete SEO Pack in Seconds',
    description:
      'Generates SEO title (<60 chars), meta description (<155 chars), short & long copy, 5 bullets, tags, and alt text.',
  },
  {
    icon: Languages,
    title: 'English & Urdu (RTL) Ready',
    description:
      'Switch seamlessly between fluent English and natural Urdu e-commerce copy with proper right-to-left formatting.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Bulk CSV to Shopify Export',
    description:
      'Upload your catalog CSV, generate descriptions for every SKU at once, and download a ready-to-import Shopify CSV.',
  },
  {
    icon: RefreshCw,
    title: 'Per-Field Regeneration',
    description:
      'Love the bullets but want a punchier SEO title? Regenerate any individual field with one click without losing the rest.',
  },
  {
    icon: ShieldCheck,
    title: 'Saved History & Search',
    description:
      'Every generation is stored securely in your MongoDB history so you can search, filter, copy, or reuse anytime.',
  },
];

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Powered by Google Gemini Vision &amp; SEO Intelligence</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Turn Product Photos &amp; Specs into{' '}
              <span className="text-indigo-600">High-Converting SEO Copy</span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
              Write Shopify-ready product titles, meta descriptions, persuasive bullets, and
              accessible alt text in English or Urdu—individually or in bulk CSV batches.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={user ? '/generator' : '/auth?mode=register'}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:w-auto"
              >
                <span>{user ? 'Open Generator' : 'Start Writing Free'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={user ? '/bulk' : '/auth'}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-7 py-3 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
              >
                {user ? 'Try Bulk CSV Mode' : 'Log In to Account'}
              </Link>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-500">
              Free tier includes 10 AI generations per day • No credit card required
            </p>
          </div>

          {/* Interactive Sample Preview Card */}
          <div className="mx-auto mt-14 max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Live Output Preview — Premium Tone
                </span>
              </div>
              <span className="font-mono-counter rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                SEO Title: 52/60 chars
              </span>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    SEO Title
                  </p>
                  <p className="mt-1 font-semibold text-indigo-700">
                    Artisan Matte Ceramic Pour-Over Coffee Dripper Set
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Meta Description (146/155)
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Brew cafe-grade coffee at home with our handcrafted matte ceramic pour-over
                    dripper. Heat-retaining, dishwasher-safe, and built for daily rituals.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Tags
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {['pour over coffee', 'ceramic dripper', 'specialty coffee', 'barista gear'].map(
                      (t) => (
                        <span
                          key={t}
                          className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                        >
                          {t}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  5 Key Benefit Bullets
                </p>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                  {[
                    'High-fired stoneware locks in ideal brewing temperature',
                    'Spiral interior ribs ensure even water extraction',
                    'Scratch-resistant matte glaze in warm minimalist tones',
                    'Fits standard V60 #02 paper filters effortlessly',
                    'Dishwasher-safe for quick morning cleanup',
                  ].map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything online stores need to rank and convert
            </h2>
            <p className="mt-4 text-base text-slate-600">
              Built specifically for e-commerce founders, catalog managers, and agencies.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 transition-colors hover:border-indigo-200 hover:bg-white"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
