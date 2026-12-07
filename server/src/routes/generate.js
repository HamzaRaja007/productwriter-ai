import express from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { checkDailyQuota } from '../middleware/usageLimit.js';
import { generateProductCopy, regenerateSingleField } from '../services/geminiService.js';
import { Generation } from '../models/Generation.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, or GIF images are supported.'));
    }
  },
});

function parseKeyFeatures(raw) {
  if (Array.isArray(raw)) return raw.map((f) => String(f).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((f) => String(f).trim()).filter(Boolean);
    } catch {
      return raw
        .split('\n')
        .map((line) => line.replace(/^[-•*]\s*/, '').trim())
        .filter(Boolean);
    }
  }
  return [];
}

router.post(
  '/',
  requireAuth,
  aiLimiter,
  upload.single('image'),
  checkDailyQuota(1),
  async (req, res, next) => {
    try {
      const { productName, category, keyFeatures, targetCustomer, tone, language } = req.body;

      if (!productName || !String(productName).trim()) {
        return res.status(400).json({ message: 'Product name is required.' });
      }

      const input = {
        productName: String(productName).trim(),
        category: String(category || '').trim(),
        keyFeatures: parseKeyFeatures(keyFeatures),
        targetCustomer: String(targetCustomer || '').trim(),
        tone: ['premium', 'friendly', 'playful', 'technical'].includes(tone) ? tone : 'friendly',
        language: language === 'Urdu' ? 'Urdu' : 'English',
        hasImage: Boolean(req.file),
      };

      const aiResult = await generateProductCopy(input, req.file || null);
      const { visionDetails, ...output } = aiResult;

      const generation = await Generation.create({
        userId: req.user._id,
        source: 'single',
        input: {
          ...input,
          visionDetails: visionDetails || '',
        },
        output,
      });

      const quota = await req.quotaIncrement(1);

      res.status(201).json({
        generation,
        quota,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/regenerate', requireAuth, aiLimiter, async (req, res, next) => {
  try {
    const { generationId, field, input, currentOutput } = req.body;

    if (!field) {
      return res.status(400).json({ message: 'Field name is required.' });
    }

    let targetGen = null;
    if (generationId) {
      targetGen = await Generation.findOne({ _id: generationId, userId: req.user._id });
    }

    const effectiveInput = targetGen ? targetGen.input : input;
    const effectiveOutput = targetGen ? targetGen.output : currentOutput;

    if (!effectiveInput?.productName) {
      return res.status(400).json({ message: 'Product input context is required to regenerate.' });
    }

    const newValue = await regenerateSingleField({
      input: effectiveInput,
      currentOutput: effectiveOutput,
      field,
    });

    if (targetGen) {
      targetGen.output[field] = newValue;
      await targetGen.save();
    }

    res.json({
      field,
      value: newValue,
      generationId: targetGen?._id || null,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
