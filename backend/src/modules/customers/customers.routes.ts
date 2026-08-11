import { Router } from 'express';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from './customers.controller';
import { verifyAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/admin/customers', verifyAdmin, getCustomers);
router.post('/admin/customers', verifyAdmin, createCustomer);
router.patch('/admin/customers/:id', verifyAdmin, updateCustomer);
router.delete('/admin/customers/:id', verifyAdmin, deleteCustomer);

export default router;
