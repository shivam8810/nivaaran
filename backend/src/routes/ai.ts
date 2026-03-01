import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth';

export const aiRouter = Router();

const AI_URL = process.env.AI_SERVICE_URL || 'http://ai:8000';

aiRouter.post('/classify-image', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/classify-image`, req.body);
    res.json(response.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      next(error);
    }
  }
});

aiRouter.post('/analyze-text', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/analyze-text`, req.body);
    res.json(response.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      next(error);
    }
  }
});

aiRouter.post('/duplicate-check', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.post(`${AI_URL}/duplicate-check`, req.body);
    res.json(response.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      next(error);
    }
  }
});

aiRouter.get('/hotspots', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await axios.get(`${AI_URL}/hotspots`);
    res.json(response.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      next(error);
    }
  }
});
