import express from 'express';
import { upload } from '../middleware/upload.js';
import { uploadFile, getFiles, deleteFile, getFileData, getExtraction } from '../controllers/fileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/upload', requireAuth, upload.single('file'), uploadFile);
router.get('/', requireAuth, getFiles);
router.delete('/:id', requireAuth, deleteFile);
router.get('/:id/data', requireAuth, getFileData);
router.get('/:id/extraction', requireAuth, getExtraction);

export default router;
