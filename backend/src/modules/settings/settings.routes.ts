import { Router } from 'express';
import {
  getCompanyProfile,
  updateCompanyProfile,
  getContactSettings,
  updateContactSettings,
  getSiteSettings,
  updateSiteSettings,
  getSeoSettings,
  updateSeoSettings,
  getSocialLinks,
  updateSocialLinks,
} from './settings.controller';

const router = Router();

// Public Settings Routes
router.get('/public/settings/company', getCompanyProfile);
router.get('/public/settings/contact', getContactSettings);
router.get('/public/settings/social', getSocialLinks);
router.get('/public/settings/seo', getSeoSettings);

// Admin Settings Routes
router.get('/admin/settings/company', getCompanyProfile);
router.post('/admin/settings/company', updateCompanyProfile);
router.patch('/admin/settings/company', updateCompanyProfile);

router.get('/admin/settings/contact', getContactSettings);
router.post('/admin/settings/contact', updateContactSettings);
router.patch('/admin/settings/contact', updateContactSettings);

router.get('/admin/settings/website', getSiteSettings);
router.post('/admin/settings/website', updateSiteSettings);
router.patch('/admin/settings/website', updateSiteSettings);

router.get('/admin/settings/seo', getSeoSettings);
router.post('/admin/settings/seo', updateSeoSettings);
router.patch('/admin/settings/seo', updateSeoSettings);

router.get('/admin/settings/social', getSocialLinks);
router.post('/admin/settings/social', updateSocialLinks);
router.patch('/admin/settings/social', updateSocialLinks);

export default router;
