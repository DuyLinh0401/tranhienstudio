import { Router } from 'express';
import { verifyAdmin } from '../../middlewares/auth.middleware';
import {
  getPublicProjects,
  getProjectBySlug,
  getProjectFilters,
  getAdminProjects,
  createProject,
  updateProject,
  deleteProject,
  getProjectCategories,
  createProjectCategory,
  updateProjectCategory,
  deleteProjectCategory,
  getDesignStyles,
  createDesignStyle,
  updateDesignStyle,
  deleteDesignStyle,
  getProjectTags,
  createProjectTag,
  deleteProjectTag,
} from './projects.controller';

const router = Router();

// Public Routes
router.get('/public/projects', getPublicProjects);
router.get('/public/projects/filters', getProjectFilters);
router.get('/public/projects/:slug', getProjectBySlug);

// Admin Projects Routes
router.get('/admin/projects', verifyAdmin, getAdminProjects);
router.post('/admin/projects', verifyAdmin, createProject);
router.patch('/admin/projects/:id', verifyAdmin, updateProject);
router.delete('/admin/projects/:id', verifyAdmin, deleteProject);

// Admin Categories Routes
router.get('/admin/projects/categories', verifyAdmin, getProjectCategories);
router.post('/admin/projects/categories', verifyAdmin, createProjectCategory);
router.patch('/admin/projects/categories/:id', verifyAdmin, updateProjectCategory);
router.delete('/admin/projects/categories/:id', verifyAdmin, deleteProjectCategory);

// Admin Styles Routes
router.get('/admin/projects/styles', verifyAdmin, getDesignStyles);
router.post('/admin/projects/styles', verifyAdmin, createDesignStyle);
router.patch('/admin/projects/styles/:id', verifyAdmin, updateDesignStyle);
router.delete('/admin/projects/styles/:id', verifyAdmin, deleteDesignStyle);

// Admin Tags Routes
router.get('/admin/projects/tags', verifyAdmin, getProjectTags);
router.post('/admin/projects/tags', verifyAdmin, createProjectTag);
router.delete('/admin/projects/tags/:id', verifyAdmin, deleteProjectTag);

export default router;
