import express from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { requireAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { getTodayString } from '../middleware/usageLimit.js';
import { generateProductCopy } from '../services/geminiService.js';
import { Generation } from '../models/Generation.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

function toSlug(text) {
  return String(text || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function buildBodyHtml(output) {
  const bullets = (output.bulletPoints || []).map((b) => `<li>${b}</li>`).join('');
  return `<p><strong>${output.shortDescription || ''}</strong></p><p>${output.longDescription || ''}</p>${
    bullets ? `<ul>${bullets}</ul>` : ''
  }`;
}

export function formatShopifyCsv(items) {
  const rows = items.map((item) => {
    const { input, output } = item;
    return {
      Handle: toSlug(input.productName),
      Title: input.productName,
      'Body (HTML)': buildBodyHtml(output),
      Vendor: 'ProductWriter AI',
      'Product Category': input.category || '',
      Type: input.category || '',
      Tags: (output.tags || []).join(', '),
      Published: 'TRUE',
      'SEO Title': output.seoTitle || '',
      'SEO Description': output.metaDescription || '',
      'Image Alt Text': output.imageAltText || '',
      Status: 'active',
    };
  });

  return stringify(rows, { header: true });
}

router.post('/', requireAuth, aiLimiter, upload.single('file'), async (req, res, next) => {
  try {
    let products = [];

    if (req.file) {
      const csvText = req.file.buffer.toString('utf-8');
      const records = parse(csvText, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
      products = records.map((row) => ({
        productName: row.productName || row['Product Name'] || row.title || row.Title || '',
        category: row.category || row.Category || '',
        keyFeatures: (row.keyFeatures || row['Key Features'] || row.features || '')
          .split(/[;|]/)
          .map((s) => s.trim())
          .filter(Boolean),
        targetCustomer: row.targetCustomer || row['Target Customer'] || '',
        tone: row.tone || row.Tone || req.body.tone || 'friendly',
        language: row.language || row.Language || req.body.language || 'English',
      }));
    } else if (Array.isArray(req.body.products)) {
      products = req.body.products;
    }

    products = products.filter((p) => p.productName && String(p.productName).trim());

    if (products.length === 0) {
      return res.status(400).json({
        message: 'No valid products found. Ensure your CSV has a "productName" column.',
      });
    }

    const user = req.user;
    const limit = Number(process.env.DAILY_FREE_LIMIT || 10);
    const today = getTodayString();
    if (!user.dailyUsage || user.dailyUsage.date !== today) {
      user.dailyUsage = { date: today, count: 0 };
    }
    const remaining = Math.max(0, limit - user.dailyUsage.count);

    if (products.length > remaining) {
      return res.status(429).json({
        message: `Batch has ${products.length} products, but you only have ${remaining} of ${limit} daily generations remaining.`,
        quota: { limit, used: user.dailyUsage.count, remaining, resetDate: today },
      });
    }

    const results = [];
    const errors = [];

    for (let i = 0; i < products.length; i++) {
      const item = products[i];
      const input = {
        productName: String(item.productName).trim(),
        category: String(item.category || '').trim(),
        keyFeatures: Array.isArray(item.keyFeatures)
          ? item.keyFeatures
          : String(item.keyFeatures || '')
              .split(/[;|]/)
              .map((s) => s.trim())
              .filter(Boolean),
        targetCustomer: String(item.targetCustomer || '').trim(),
        tone: ['premium', 'friendly', 'playful', 'technical'].includes(item.tone)
          ? item.tone
          : 'friendly',
        language: item.language === 'Urdu' ? 'Urdu' : 'English',
        hasImage: false,
      };

      try {
        const aiResult = await generateProductCopy(input, null);
        const { visionDetails, ...output } = aiResult;

        const generation = await Generation.create({
          userId: user._id,
          source: 'bulk',
          input: { ...input, visionDetails: '' },
          output,
        });

        results.push(generation);
      } catch (err) {
        errors.push({ index: i, productName: input.productName, error: err.message });
      }
    }

    user.dailyUsage.count += results.length;
    await user.save();

    const shopifyCsv = formatShopifyCsv(results);

    res.status(201).json({
      results,
      errors,
      shopifyCsv,
      quota: user.getQuotaStatus(),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
