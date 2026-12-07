import { useState } from 'react';
import Papa from 'papaparse';
import {
  Upload,
  Download,
  FileSpreadsheet,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/Toast';

const SAMPLE_CSV = `productName,category,keyFeatures,targetCustomer,tone,language
Ceramic Pour-Over Dripper,Kitchen & Coffee,High-fired stoneware;Spiral ribs;Dishwasher safe,Home baristas,premium,English
Organic Cotton Crewneck Tee,Apparel,100% combed cotton;Pre-shrunk;Breathable knit,Everyday shoppers,friendly,English`;

export function BulkPage() {
  const { quota, updateQuota } = useAuth();
  const [file, setFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState([]);
  const [shopifyCsv, setShopifyCsv] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'productwriter-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError('');
    setResults([]);
    setErrors([]);
    setShopifyCsv('');
    setFile(selected);

    Papa.parse(selected, {
      header: true,
      skipEmptyLines: true,
      complete: (parsed) => {
        setPreviewRows(parsed.data || []);
      },
      error: (err) => {
        setError(`Failed to parse CSV: ${err.message}`);
      },
    });
  };

  const handleBulkGenerate = async () => {
    if (!file) {
      setError('Please upload a CSV file first.');
      return;
    }

    setError('');
    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const data = await api.bulkGenerate(formData);
      setResults(data.results || []);
      setErrors(data.errors || []);
      setShopifyCsv(data.shopifyCsv || '');
      if (data.quota) updateQuota(data.quota);
      showToast(`Generated SEO copy for ${data.results?.length || 0} products!`);
    } catch (err) {
      setError(err.message || 'Bulk generation failed.');
      if (err.quota) updateQuota(err.quota);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadShopify = () => {
    if (!shopifyCsv) return;
    const blob = new Blob([shopifyCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopify-products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bulk CSV Generator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload a product CSV, generate SEO copy in batch, and export a Shopify-ready import CSV.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {quota && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
              <span className="text-slate-500">Quota: </span>
              <span className="font-mono-counter font-semibold text-indigo-700">
                {quota.remaining}/{quota.limit} left
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Sample CSV</span>
          </button>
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

      {/* Upload Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 px-6 py-10 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30">
          <Upload className="mb-3 h-8 w-8 text-indigo-600" aria-hidden="true" />
          <span className="text-base font-semibold text-slate-900">
            {file ? file.name : 'Drop your product CSV here or click to browse'}
          </span>
          <span className="mt-1 text-xs text-slate-500">
            Columns: productName, category, keyFeatures (semicolon-separated), targetCustomer, tone, language
          </span>
          <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="sr-only" />
        </label>

        {previewRows.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-800">
                Preview ({previewRows.length} {previewRows.length === 1 ? 'product' : 'products'})
              </p>
              <button
                type="button"
                onClick={handleBulkGenerate}
                disabled={processing}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Generating {previewRows.length} products...</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                    <span>Generate All ({previewRows.length})</span>
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Tone</th>
                    <th className="px-4 py-3">Language</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {previewRows.slice(0, 10).map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {row.productName || row['Product Name'] || '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.category || row.Category || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{row.tone || 'friendly'}</td>
                      <td className="px-4 py-3 text-slate-600">{row.language || 'English'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Results + Shopify CSV Export */}
      {results.length > 0 && (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden="true" />
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Generated {results.length} Shopify-Ready Products
                </h2>
                {errors.length > 0 && (
                  <p className="text-xs text-amber-700">{errors.length} row(s) failed.</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadShopify}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Shopify Import CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SEO Title</th>
                  <th className="px-4 py-3">Meta Description</th>
                  <th className="px-4 py-3">Tags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {results.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.input.productName}</td>
                    <td className="px-4 py-3 text-indigo-700">{item.output.seoTitle}</td>
                    <td className="px-4 py-3 text-slate-600 max-w-md">{item.output.metaDescription}</td>
                    <td className="px-4 py-3 text-slate-500">{(item.output.tags || []).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
