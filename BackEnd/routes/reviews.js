import express from 'express';
import Review from '../models/Review.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET all reviews — public
router.get('/', async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ created_at: -1 }).limit(100);
    res.json(reviews);
  } catch (err) { next(err); }
});

// POST new review — auth required, one per user (update if exists)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment || comment.trim().length < 3) {
      return res.status(400).json({ error: 'Note et commentaire requis (min 3 caractères)' });
    }
    const data = {
      user_id:   req.user.id,
      user_name: req.user.name,
      rating:    Math.min(5, Math.max(1, Math.round(Number(rating)))),
      comment:   comment.trim().slice(0, 600)
    };
    // Upsert — one review per user
    const review = await Review.findOneAndUpdate(
      { user_id: req.user.id },
      { ...data, created_at: new Date() },
      { upsert: true, new: true }
    );
    res.status(201).json(review);
  } catch (err) { next(err); }
});

// DELETE own review — auth required
router.delete('/', requireAuth, async (req, res, next) => {
  try {
    await Review.deleteOne({ user_id: req.user.id });
    res.json({ success: true });
  } catch (err) { next(err); }
});

export default router;
