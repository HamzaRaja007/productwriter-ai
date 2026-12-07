import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Generation } from '../models/Generation.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { q = '', tone = '', language = '', page = 1, limit = 20 } = req.query;
    const filter = { userId: req.user._id };

    if (tone && ['premium', 'friendly', 'playful', 'technical'].includes(tone)) {
      filter['input.tone'] = tone;
    }
    if (language && ['English', 'Urdu'].includes(language)) {
      filter['input.language'] = language;
    }
    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { 'input.productName': regex },
        { 'input.category': regex },
        { 'output.seoTitle': regex },
        { 'output.tags': regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Generation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Generation.countDocuments(filter),
    ]);

    res.json({
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const deleted = await Generation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Generation not found.' });
    }

    res.json({ message: 'Generation deleted.', id: deleted._id });
  } catch (error) {
    next(error);
  }
});

export default router;
