import { Router } from 'express';
import { login, getMe, logout, registerSendOtp, registerVerifyOtp, changePassword } from './auth.controller';
import { verifyAdmin } from '../../middlewares/auth.middleware';
import { authLimiter } from '../../middlewares/rateLimiter.middleware';

const router = Router();

// Gmail OTP Registration Endpoints
router.post('/register-send-otp', authLimiter, registerSendOtp);
router.post('/register-verify-otp', authLimiter, registerVerifyOtp);

// Auth Endpoints
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', verifyAdmin, getMe);
router.post('/change-password', verifyAdmin, changePassword);

export default router;
