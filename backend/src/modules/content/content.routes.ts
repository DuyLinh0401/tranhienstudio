import { Router } from 'express';
import { verifyAdmin } from '../../middlewares/auth.middleware';
import {
  getPublicBanners,
  getPublicVideos,
  getPublicFaqs,
  getPublicTestimonials,
  getPublicWorkProcesses,
  getPublicCompanyStats,
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getVideos,
  createVideo,
  updateVideo,
  deleteVideo,
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getWorkProcesses,
  createWorkProcess,
  updateWorkProcess,
  deleteWorkProcess,
} from './content.controller';

const router = Router();

// Public Content Routes
router.get('/public/banners', getPublicBanners);
router.get('/public/videos', getPublicVideos);
router.get('/public/faqs', getPublicFaqs);
router.get('/public/testimonials', getPublicTestimonials);
router.get('/public/work-processes', getPublicWorkProcesses);
router.get('/public/company-stats', getPublicCompanyStats);

// Admin Banners Routes
router.get('/admin/banners', verifyAdmin, getBanners);
router.post('/admin/banners', verifyAdmin, createBanner);
router.patch('/admin/banners/:id', verifyAdmin, updateBanner);
router.delete('/admin/banners/:id', verifyAdmin, deleteBanner);

// Admin Videos Routes
router.get('/admin/videos', verifyAdmin, getVideos);
router.post('/admin/videos', verifyAdmin, createVideo);
router.patch('/admin/videos/:id', verifyAdmin, updateVideo);
router.delete('/admin/videos/:id', verifyAdmin, deleteVideo);

// Admin FAQs Routes
router.get('/admin/faqs', verifyAdmin, getFaqs);
router.post('/admin/faqs', verifyAdmin, createFaq);
router.patch('/admin/faqs/:id', verifyAdmin, updateFaq);
router.delete('/admin/faqs/:id', verifyAdmin, deleteFaq);

// Admin Testimonials Routes
router.get('/admin/testimonials', verifyAdmin, getTestimonials);
router.post('/admin/testimonials', verifyAdmin, createTestimonial);
router.patch('/admin/testimonials/:id', verifyAdmin, updateTestimonial);
router.delete('/admin/testimonials/:id', verifyAdmin, deleteTestimonial);

// Admin Work Processes Routes
router.get('/admin/work-processes', verifyAdmin, getWorkProcesses);
router.post('/admin/work-processes', verifyAdmin, createWorkProcess);
router.patch('/admin/work-processes/:id', verifyAdmin, updateWorkProcess);
router.delete('/admin/work-processes/:id', verifyAdmin, deleteWorkProcess);

export default router;
