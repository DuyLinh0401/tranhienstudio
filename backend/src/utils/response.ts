import { Response } from 'express';

export function sendSuccess(res: Response, message: string, data: any = {}, statusCode = 200, pagination?: any) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(pagination ? { pagination } : {}),
  });
}

export function sendError(res: Response, message: string, errors: any[] = [], statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
