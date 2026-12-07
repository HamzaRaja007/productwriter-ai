import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <span>ProductWriter AI</span>
        </div>
        <p>Built for Shopify, WooCommerce &amp; D2C stores. English &amp; Urdu SEO copywriting.</p>
      </div>
    </footer>
  );
}
