import express from 'express';
import multer from 'multer';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { getFileBucket } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Configure Multer for memory buffer uploads up to 25MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024 // 25 MB max per attachment
  }
});

// POST /api/files/upload - Upload file attachment to MongoDB GridFS
router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const bucket = getFileBucket();
    if (!bucket) {
      return res.status(503).json({ error: 'Storage service is currently unavailable.' });
    }

    const { originalname, mimetype, buffer, size } = req.file;
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    const clientFileId = req.body?.id || `f_${crypto.randomUUID()}`;

    // Upload to GridFS
    const uploadStream = bucket.openUploadStream(originalname, {
      contentType: mimetype || 'application/octet-stream',
      metadata: {
        ownerId: req.user._id,
        clientFileId,
        sha256,
        uploadedAt: new Date().toISOString()
      }
    });

    uploadStream.end(buffer);

    await new Promise((resolve, reject) => {
      uploadStream.on('finish', resolve);
      uploadStream.on('error', reject);
    });

    return res.status(201).json({
      id: clientFileId,
      name: originalname,
      size,
      type: mimetype || 'application/octet-stream',
      sha256,
      addedAt: new Date().toISOString(),
      gridFsId: uploadStream.id
    });
  } catch (error) {
    console.error('[File Upload Error]:', error);
    return res.status(500).json({ error: 'Failed to upload attachment.' });
  }
});

// GET /api/files/:id - Stream file from GridFS
router.get('/:id', async (req, res) => {
  try {
    const bucket = getFileBucket();
    if (!bucket) {
      return res.status(503).json({ error: 'Storage service is currently unavailable.' });
    }

    const fileIdParam = req.params.id;
    let fileDoc = null;

    // Check if param is valid ObjectId
    if (mongoose.Types.ObjectId.isValid(fileIdParam)) {
      const docs = await bucket.find({ _id: new mongoose.Types.ObjectId(fileIdParam) }).limit(1).toArray();
      if (docs.length > 0) fileDoc = docs[0];
    }

    // If not found by ObjectId, check by metadata.clientFileId
    if (!fileDoc) {
      const docs = await bucket.find({ 'metadata.clientFileId': fileIdParam }).limit(1).toArray();
      if (docs.length > 0) fileDoc = docs[0];
    }

    if (!fileDoc) {
      return res.status(404).json({ error: 'File not found.' });
    }

    res.set({
      'Content-Type': fileDoc.contentType || 'application/octet-stream',
      'Content-Length': fileDoc.length,
      'Content-Disposition': `inline; filename="${encodeURIComponent(fileDoc.filename)}"`,
      'Cache-Control': 'public, max-age=31536000, immutable'
    });

    const downloadStream = bucket.openDownloadStream(fileDoc._id);
    downloadStream.on('error', (err) => {
      console.error('[File Stream Error]:', err);
      if (!res.headersSent) res.status(500).json({ error: 'Stream error.' });
    });

    downloadStream.pipe(res);
  } catch (error) {
    console.error('[File GET Error]:', error);
    return res.status(500).json({ error: 'Failed to retrieve file.' });
  }
});

export default router;
