import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import multerS3 from 'multer-s3';
import { S3Client } from '@aws-sdk/client-s3';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import path from 'path';

export const mediaRouter = Router();

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
});
const publicS3Base = (process.env.S3_PUBLIC_URL || process.env.S3_ENDPOINT || 'http://localhost:9000').replace(/\/$/, '');

const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.S3_BUCKET || 'civic-platform',
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|mp4|mov|pdf/;
    cb(null, allowed.test(file.mimetype));
  },
});

mediaRouter.post('/upload', authenticate, upload.array('files', 5), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { issueId } = req.body;
    const files = (req.files || []) as Array<Express.Multer.File & { location?: string; key: string }>;

    const media = await Promise.all(
      files.map((file) =>
        prisma.issueMedia.create({
          data: {
            issueId,
            url: (file.location || `${publicS3Base}/${process.env.S3_BUCKET || 'civic-platform'}/${file.key}`)
              .replace('http://minio:9000', 'http://localhost:9000'),
            key: file.key,
            type: file.mimetype.startsWith('image') ? 'IMAGE' : file.mimetype.startsWith('video') ? 'VIDEO' : 'DOCUMENT',
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
        })
      )
    );

    res.status(201).json(media);
  } catch (err) {
    next(err);
  }
});
