import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './routes';
import { globalLimiter } from './middlewares/rateLimiter.middleware';

const app = express();

// Security HTTP Headers
app.use(helmet());

// Dynamic CORS configuration allowing localhost origins & environment whitelists
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      
      // In development mode or if origin is in whitelist, allow request
      if (
        process.env.NODE_ENV !== 'production' ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
      
      return callback(new Error('Cross-Origin Request Blocked by CORS Policy.'));
    },
    credentials: true,
  })
);

// Payload Size Limitation to prevent DoS attacks (Strict 1MB limit)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

app.use(morgan('dev'));

// Apply Global Rate Limiter to all API routes
app.use('/api/v1', globalLimiter);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Interior Design Backend API Server Running' });
});

// API v1 Routes
app.use('/api/v1', routes);

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled Error:', err);
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 413 ? 'Dung lượng payload gửi lên quá lớn (tối đa 1MB).' : 'Lỗi máy chủ nội bộ',
    errors: [err.message || 'Internal server error'],
  });
});

export default app;
