import rateLimit from 'express-rate-limit';

// Global API rate limiter: 10,000 requests per 15 minutes for smooth local development
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000, // High limit for local development & Next.js SSR/client fetches
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Quá nhiều yêu cầu gửi tới máy chủ. Vui lòng thử lại sau 15 phút.',
    errors: ['Rate limit exceeded.'],
  },
});

// Strict Auth rate limiter: Max 30 attempts per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Vượt quá giới hạn thử đăng nhập. Vui lòng thử lại sau 15 phút.',
    errors: ['Authentication rate limit exceeded.'],
  },
});

// Form submission rate limiter: Max 50 lead submissions per 15 minutes
export const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Vượt quá giới hạn gửi yêu cầu tư vấn.',
    errors: ['Form submission rate limit exceeded.'],
  },
});
