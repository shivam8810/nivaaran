import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { authMiddleware } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// POST /api/ai/classify-image
router.post('/classify-image', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/classify-image`, req.body, { timeout: 30000 });
    res.json(response.data);
  } catch (err: any) {
    if (err.code === 'ECONNREFUSED') throw new AppError('AI service unavailable', 503);
    next(err);
  }
});

// POST /api/ai/analyze-text
router.post('/analyze-text', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/analyze-text`, req.body, { timeout: 10000 });
    res.json(response.data);
  } catch (err: any) {
    if (err.code === 'ECONNREFUSED') throw new AppError('AI service unavailable', 503);
    next(err);
  }
});

// POST /api/ai/priority-score
router.post('/priority-score', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/priority-score`, req.body, { timeout: 10000 });
    res.json(response.data);
  } catch (err: any) {
    next(err);
  }
});

// POST /api/ai/duplicate-check
router.post('/duplicate-check', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/duplicate-check`, req.body, { timeout: 15000 });
    res.json(response.data);
  } catch (err: any) {
    next(err);
  }
});

// GET /api/ai/hotspots
router.get('/hotspots', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.get(`${AI_URL}/hotspots`, { timeout: 15000 });
    res.json(response.data);
  } catch (err: any) {
    next(err);
  }
});

export default router;
