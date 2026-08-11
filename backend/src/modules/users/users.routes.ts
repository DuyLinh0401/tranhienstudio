import { Router } from 'express';
import { getUsers, grantUser, toggleBanUser, deleteUser } from './users.controller';
import { verifyAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/admin/users', verifyAdmin, getUsers);
router.post('/admin/users/grant', verifyAdmin, grantUser);
router.patch('/admin/users/:id/ban', verifyAdmin, toggleBanUser);
router.delete('/admin/users/:id', verifyAdmin, deleteUser);

export default router;
