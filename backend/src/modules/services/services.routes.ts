import { Router } from 'express';
import { verifyAdmin } from '../../middlewares/auth.middleware';
import {
  getPublicServices,
  getPublicServiceBySlug,
  getPublicPricingPackages,
  getServices,
  createService,
  updateService,
  deleteService,
  getPricingPackages,
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackage,
} from './services.controller';

const router = Router();

// Public Services Routes
router.get('/public/services', getPublicServices);
router.get('/public/services/packages', getPublicPricingPackages);
router.get('/public/services/:slug', getPublicServiceBySlug);

// Admin Services Routes
router.get('/admin/services', verifyAdmin, getServices);
router.post('/admin/services', verifyAdmin, createService);
router.patch('/admin/services/:id', verifyAdmin, updateService);
router.delete('/admin/services/:id', verifyAdmin, deleteService);

// Admin Pricing Packages Routes
router.get('/admin/services/packages', verifyAdmin, getPricingPackages);
router.post('/admin/services/packages', verifyAdmin, createPricingPackage);
router.patch('/admin/services/packages/:id', verifyAdmin, updatePricingPackage);
router.delete('/admin/services/packages/:id', verifyAdmin, deletePricingPackage);

export default router;
