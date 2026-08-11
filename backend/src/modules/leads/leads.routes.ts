import { Router } from 'express';
import { submitLead, getAdminLeads, updateLeadStatus, addLeadNote } from './leads.controller';
import { verifyAdmin } from '../../middlewares/auth.middleware';
import { leadLimiter } from '../../middlewares/rateLimiter.middleware';

const router = Router();

// Public Guest Endpoint with anti-spam leadLimiter
router.post('/public/leads', leadLimiter, submitLead);

// Admin Restricted Endpoints
router.get('/admin/leads', verifyAdmin, getAdminLeads);
router.patch('/admin/leads/:id/status', verifyAdmin, updateLeadStatus);
router.post('/admin/leads/:id/notes', verifyAdmin, addLeadNote);

export default router;
