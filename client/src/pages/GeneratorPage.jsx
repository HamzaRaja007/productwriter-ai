import { useState } from 'react';
import {
  Sparkles,
  Upload,
  X,
  Plus,
  Loader2,
  Eye,
  AlertCircle,
  Wand2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { OutputCard } from '../components/OutputCard';
import { Toast } from '../components/Toast';

const TONES = [
  { id: 'premium', label: 'Premium', desc: 'Refined, luxury, elevated' },
  { id: 'friendly', label: 'Friendly', desc: 'Warm, approachable, clear' },
  { id: 'playful', label: 'Playful', desc: 'Witty, energetic, bold' },
  { id: 'technical', label: 'Technical', desc: 'Spec-driven, precise' },
];

export function GeneratorPage() {
  const { quota, updateQuota } = useAuth();

  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [features, setFeatures] = useState(['']);
  const [targetCustomer, setTargetCustomer] = useState('');
  const [tone, setTone] = useState('friendly');
  const [language, setLanguage] = useState('English');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [generating, setGenerating] = useState(false);
  const [regeneratingField, setRegeneratingField] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleFeatureChange = (idx, value) => {
    setFeatures((prev) => prev.map((f, i) => (i === idx ? value : f)));
  };

  const addFeature = () => {
    setFeatures((prev) => [...prev, '']);
  };

  const removeFeature = (idx) => {
    setFeatures((prev) => (prev.length === 1 ? [''] : prev.filter((_, i) => i !== idx)));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }
    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview('');
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (!productName.trim()) {
      setError('Please enter a product name.');
      return;
    }

    setGenerating(true);
    try {
      const formData = new FormData();
      formData.append('productName', productName.trim());
      formData.append('category', category.trim());
      formData.append(
        'keyFeatures',
        JSON.stringify(features.map((f) => f.trim()).filter(Boolean))
      );
      formData.append('targetCustomer', targetCustomer.trim());
      formData.append('tone', tone);
      formData.append('language', language);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const data = await api.generate(formData);
      setResult(data.generation);
      if (data.quota) updateQuota(data.quota);
      showToast('SEO product copy generated and saved to history!');
    } catch (err) {
      setError(err.message || 'Failed to generate product copy.');
      if (err.quota) updateQuota(err.quota);
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerate = async (field) => {
    if (!result) return;
    setRegeneratingField(field);
    try {
      const data = await api.regenerateField({
        generationId: result._id,
        field,
        input: result.input,
        currentOutput: result.output,
      });

      setResult((prev) => ({
        ...prev,
        output: {
          ...prev.output,
          [field]: data.value,
        },
      }));
      showToast(`Regenerated ${field} successfully.`);
    } catch (err) {
      showToast(err.message || 'Failed to regenerate field.', 'error');
    } finally {
      setRegeneratingField('');
    }
  };

  const isRtl = result?.input?.language === 'Urdu';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            SEO Product Copy Generator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter product details or upload a photo to generate complete store-ready copy.
          </p>
        </div>
        {quota && (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
            <span className="text-slate-500">Daily quota: </span>
            <span className="font-mono-counter font-semibold text-indigo-700">
              {quota.remaining} / {quota.limit} remaining
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Input Form */}
        <form
          onSubmit={handleGenerate}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 h-fit"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="product-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Product Name <span className="text-red-600">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Wireless Noise-Canceling Headphones"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </label>
              <input
                id="category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Audio & Electronics"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="target-customer"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Target Customer
              </label>
              <input
                id="target-customer"
                type="text"
                value={targetCustomer}
                onChange={(e) => setTargetCustomer(e.target.value)}
                placeholder="e.g. Remote workers, commuters"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
              />
            </div>
          </div>

          {/* Key Features Bullet List */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">Key Features</label>
              <button
                type="button"
                onClick={addFeature}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add feature
              </button>
            </div>
            <div className="space-y-2">
              {features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => handleFeatureChange(idx, e.target.value)}
                    placeholder={`Feature ${idx + 1} (e.g. 40-hour battery life)`}
                    aria-label={`Key feature ${idx + 1}`}
                    className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/20"
                  />
                  {features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFeature(idx)}
                      aria-label={`Remove feature ${idx + 1}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Tone Selector */}
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">Tone of Voice</span>
            <div className="grid grid-cols-2 gap-2.5">
              {TONES.map((t) => {
                const active = tone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id)}
                    aria-pressed={active}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className={`text-sm font-semibold ${active ? 'text-indigo-700' : 'text-slate-900'}`}>
                      {t.label}
                    </p>
                    <p className="text-xs text-slate-500">{t.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language Toggle */}
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">Output Language</span>
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              {['English', 'Urdu'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  aria-pressed={language === lang}
                  className={`min-h-[40px] rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'Urdu' ? 'Urdu (اردو)' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Image Upload */}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Product Image <span className="text-xs font-normal text-slate-500">(Optional — AI Vision)</span>
            </span>
            {imagePreview ? (
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                <img
                  src={imagePreview}
                  alt="Uploaded product preview"
                  className="mx-auto max-h-48 rounded-lg object-contain"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove uploaded image"
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 px-4 py-6 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30">
                <Upload className="mb-2 h-6 w-6 text-indigo-600" aria-hidden="true" />
                <span className="text-sm font-medium text-slate-700">
                  Click to upload product photo
                </span>
                <span className="mt-0.5 text-xs text-slate-500">
                  JPEG, PNG, WebP up to 5 MB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageSelect}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={generating}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Generating SEO Copy...</span>
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" aria-hidden="true" />
                <span>Generate Product Copy</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Output Panel */}
        <div className="space-y-4 lg:col-span-7">
          {!result && !generating && (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Sparkles className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Your SEO pack will appear here</h2>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Fill in the product form on the left and click Generate. You can copy any field or
                regenerate individual sections on demand.
              </p>
            </div>
          )}

          {generating && (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="mt-4 h-3 w-full rounded bg-slate-100" />
                  <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {result && !generating && (
            <>
              {result.input?.visionDetails && (
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                  <Eye className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      AI Vision Detected from Image
                    </p>
                    <p className="mt-1 text-sm text-emerald-900">{result.input.visionDetails}</p>
                  </div>
                </div>
              )}

              <OutputCard
                title="SEO Title"
                subtitle="Recommended: under 60 characters"
                value={result.output.seoTitle}
                maxChars={60}
                isRtl={isRtl}
                regenerating={regeneratingField === 'seoTitle'}
                onRegenerate={() => handleRegenerate('seoTitle')}
              />

              <OutputCard
                title="Meta Description"
                subtitle="Recommended: under 155 characters"
                value={result.output.metaDescription}
                maxChars={155}
                isRtl={isRtl}
                regenerating={regeneratingField === 'metaDescription'}
                onRegenerate={() => handleRegenerate('metaDescription')}
              />

              <OutputCard
                title="Short Description"
                subtitle="Above-the-fold product summary"
                value={result.output.shortDescription}
                isRtl={isRtl}
                regenerating={regeneratingField === 'shortDescription'}
                onRegenerate={() => handleRegenerate('shortDescription')}
              />

              <OutputCard
                title="Long Description"
                subtitle="Full persuasive store description"
                value={result.output.longDescription}
                isRtl={isRtl}
                regenerating={regeneratingField === 'longDescription'}
                onRegenerate={() => handleRegenerate('longDescription')}
              />

              <OutputCard
                title="5 Key Bullet Points"
                isList
                value={result.output.bulletPoints}
                isRtl={isRtl}
                regenerating={regeneratingField === 'bulletPoints'}
                onRegenerate={() => handleRegenerate('bulletPoints')}
              />

              <OutputCard
                title="SEO & Shopify Tags"
                isTags
                value={result.output.tags}
                isRtl={isRtl}
                regenerating={regeneratingField === 'tags'}
                onRegenerate={() => handleRegenerate('tags')}
              />

              <OutputCard
                title="Image Alt Text"
                subtitle="Accessible image description"
                value={result.output.imageAltText}
                maxChars={125}
                isRtl={isRtl}
                regenerating={regeneratingField === 'imageAltText'}
                onRegenerate={() => handleRegenerate('imageAltText')}
              />
            </>
          )}
        </div>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
