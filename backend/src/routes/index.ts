import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import leadRoutes from '../modules/leads/leads.routes';
import projectRoutes from '../modules/projects/projects.routes';
import serviceRoutes from '../modules/services/services.routes';
import userRoutes from '../modules/users/users.routes';
import contentRoutes from '../modules/content/content.routes';
import customerRoutes from '../modules/customers/customers.routes';
import postRoutes from '../modules/posts/posts.routes';
import settingsRoutes from '../modules/settings/settings.routes';
import mediaRoutes from '../modules/media/media.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/', leadRoutes);
router.use('/', projectRoutes);
router.use('/', serviceRoutes);
router.use('/', userRoutes);
router.use('/', contentRoutes);
router.use('/', customerRoutes);
router.use('/', postRoutes);
router.use('/', settingsRoutes);
router.use('/', mediaRoutes);

export default router;
