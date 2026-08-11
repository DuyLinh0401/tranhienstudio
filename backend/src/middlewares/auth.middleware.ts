import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { sendError } from '../utils/response';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export function verifyAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const jwtSecret = process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET || 'super-secret-interior-design-key-2026';

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : req.cookies?.admin_session;

  if (!token) {
    return sendError(res, 'Yêu cầu xác thực Admin. Vui lòng đăng nhập.', [], 401);
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as { id: string; email: string };
    req.user = decoded;
    return next();
  } catch (error) {
    return sendError(res, 'Token xác thực không hợp lệ hoặc đã hết hạn.', [], 401);
  }
}
