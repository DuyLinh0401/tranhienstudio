import { Router } from 'express';
import multer from 'multer';
import { uploadMediaFiles, getAdminMediaList, deleteMediaFile } from './media.controller';

const router = Router();

// Configure Multer to hold files in memory for Cloudinary streaming (Max 10MB per file, max 5 files)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per image file
    files: 5, // Maximum 5 files limit per upload
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file hình ảnh (JPG, PNG, WEBP, GIF, SVG).'));
    }
  },
});

// Admin Media Cloudinary Routes (Supports upload.any() to handle images, image, file form fields)
router.post('/admin/media/upload', upload.any(), uploadMediaFiles);
router.get('/admin/media', getAdminMediaList);
router.delete('/admin/media/:id', deleteMediaFile);

export default router;
