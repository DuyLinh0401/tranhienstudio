// Post routes module - updated author and thumbnail handling
import { Router } from 'express';
import {
  getPublicPosts,
  getPublicPostBySlug,
  getAdminPosts,
  createPost,
  updatePost,
  deletePost,
  getPostCategories,
  createPostCategory,
  updatePostCategory,
  deletePostCategory,
  getPostTags,
  createPostTag,
  deletePostTag,
} from './posts.controller';

const router = Router();

// Public Routes
router.get('/public/posts', getPublicPosts);
router.get('/public/posts/categories', getPostCategories);
router.get('/public/posts/tags', getPostTags);
router.get('/public/posts/:slug', getPublicPostBySlug);

// Admin Posts Routes
router.get('/admin/posts', getAdminPosts);
router.post('/admin/posts', createPost);
router.patch('/admin/posts/:id', updatePost);
router.delete('/admin/posts/:id', deletePost);

// Admin Post Categories Routes
router.get('/admin/posts/categories', getPostCategories);
router.post('/admin/posts/categories', createPostCategory);
router.patch('/admin/posts/categories/:id', updatePostCategory);
router.delete('/admin/posts/categories/:id', deletePostCategory);

// Admin Post Tags Routes
router.get('/admin/posts/tags', getPostTags);
router.post('/admin/posts/tags', createPostTag);
router.delete('/admin/posts/tags/:id', deletePostTag);

export default router;
