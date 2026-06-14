import express from 'express';
import { getHistory, deleteHistoryItem, clearHistory } from '../controllers/historyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', requireAuth, getHistory);
router.delete('/all', requireAuth, clearHistory);
router.delete('/:id', requireAuth, deleteHistoryItem);

export default router;
