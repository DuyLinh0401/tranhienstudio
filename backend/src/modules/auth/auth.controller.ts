import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { sendOtpEmail } from '../../utils/email';

interface MemoryVerification {
  id: string;
  email: string;
  otpHash: string;
  purpose: string;
  expiresAt: Date;
  verifiedAt: Date | null;
  attempts: number;
  createdAt: Date;
  fullName: string;
  passwordHash: string;
}

const memoryVerifications = new Map<string, MemoryVerification>();

/**
 * 1. POST /api/v1/auth/register-send-otp
 * Gửi mã OTP xác thực đăng ký tài khoản mới qua Gmail
 */
export async function registerSendOtp(req: AuthenticatedRequest, res: Response) {
  const { fullName, email, password } = req.body;

  // Validate dữ liệu đầu vào
  if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
    return sendError(res, 'Vui lòng nhập Họ và Tên gia chủ.', [], 400);
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    return sendError(res, 'Vui lòng nhập địa chỉ Gmail.', [], 400);
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return sendError(res, 'Mật khẩu phải chứa ít nhất 6 ký tự.', [], 400);
  }

  const cleanEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return sendError(res, 'Địa chỉ Gmail không đúng định dạng hợp lệ.', [], 400);
  }

  // Kiểm tra tài khoản đã tồn tại trong CSDL PostgreSQL chưa
  try {
    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existingUser) {
      return sendError(res, 'Địa chỉ Gmail này đã được đăng ký tài khoản trước đó.', [], 400);
    }
  } catch (err: any) {
    console.error('❌ [Prisma DB Error]: Không thể kết nối Database PostgreSQL:', err.message);
    return sendError(res, 'Lỗi kết nối cơ sở dữ liệu PostgreSQL.', [], 500);
  }

  const now = new Date();
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const otpHash = await bcrypt.hash(otpCode, 10);
  const passwordHash = await bcrypt.hash(password, 10);
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);

  try {
    await prisma.emailVerification.create({
      data: {
        email: cleanEmail,
        otpHash,
        purpose: 'register',
        expiresAt,
        attempts: 0,
      },
    });
    console.log(`✅ [Prisma DB] Đã lưu OTP xác thực cho email ${cleanEmail} vào PostgreSQL`);
  } catch (dbErr: any) {
    console.error('❌ [Prisma DB Error] Không thể lưu OTP vào PostgreSQL:', dbErr.message);
  }

  // Lưu tạm thông tin đăng ký chờ nhập OTP
  memoryVerifications.set(cleanEmail, {
    id: 'mem-' + Date.now(),
    email: cleanEmail,
    otpHash,
    purpose: 'register',
    expiresAt,
    verifiedAt: null,
    attempts: 0,
    createdAt: now,
    fullName: fullName.trim(),
    passwordHash,
  });

  await sendOtpEmail(cleanEmail, otpCode, fullName.trim());

  return sendSuccess(res, 'Mã xác thực OTP 6 chữ số đã được gửi tới Gmail của bạn.', {
    email: cleanEmail,
    expiresInMinutes: 15,
    cooldownSeconds: 60,
  });
}

/**
 * 2. POST /api/v1/auth/register-verify-otp
 * Xác thực OTP và khởi tạo tài khoản mới trong CSDL PostgreSQL
 */
export async function registerVerifyOtp(req: AuthenticatedRequest, res: Response) {
  const jwtSecret = process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET || 'super-secret-interior-design-key-2026';
  const { email, otpCode } = req.body;

  if (!email || !otpCode) {
    return sendError(res, 'Vui lòng nhập Email và Mã OTP 6 chữ số.', [], 400);
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const cleanOtp = String(otpCode).trim();
  const now = new Date();

  const memRecord = memoryVerifications.get(cleanEmail);
  let userFullName = memRecord?.fullName || 'Người Dùng';
  let userPasswordHash = memRecord?.passwordHash;

  let dbMatched = false;

  // 1. Kiểm tra OTP trong CSDL PostgreSQL
  try {
    const dbVerification = await prisma.emailVerification.findFirst({
      where: {
        email: cleanEmail,
        purpose: 'register',
        verifiedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (dbVerification) {
      if (now > dbVerification.expiresAt) {
        return sendError(res, 'Mã OTP này đã hết hạn (15 phút). Vui lòng gửi lại mã OTP mới.', [], 400);
      }

      if (dbVerification.attempts >= 5) {
        return sendError(res, 'Bạn đã nhập sai mã OTP quá 5 lần. Mã này đã bị khóa vì bảo mật.', [], 400);
      }

      const isMatch = await bcrypt.compare(cleanOtp, dbVerification.otpHash);
      if (!isMatch) {
        const updatedAttempts = dbVerification.attempts + 1;
        await prisma.emailVerification.update({
          where: { id: dbVerification.id },
          data: { attempts: updatedAttempts },
        });
        return sendError(res, `Mã OTP xác thực không chính xác. Bạn còn ${5 - updatedAttempts} lần thử lại.`, [], 400);
      }

      await prisma.emailVerification.update({
        where: { id: dbVerification.id },
        data: { verifiedAt: now },
      });
      dbMatched = true;
    }
  } catch (dbErr: any) {
    console.error('❌ [Prisma DB Verify Error]:', dbErr.message);
  }

  // 2. Nếu CSDL không khớp, kiểm tra bộ nhớ tạm
  if (!dbMatched && memRecord) {
    const isMatch = await bcrypt.compare(cleanOtp, memRecord.otpHash);
    if (!isMatch) {
      memRecord.attempts += 1;
      return sendError(res, `Mã OTP xác thực không chính xác. Bạn còn ${5 - memRecord.attempts} lần thử lại.`, [], 400);
    }
    memRecord.verifiedAt = now;
  } else if (!dbMatched && !memRecord) {
    return sendError(res, 'Không tìm thấy thông tin đăng ký mã OTP cho Gmail này.', [], 400);
  }

  if (!userPasswordHash) {
    return sendError(res, 'Không tìm thấy dữ liệu mật khẩu đăng ký.', [], 400);
  }

  // 3. Tạo tài khoản chính thức lưu CSDL PostgreSQL
  try {
    const newUser = await prisma.user.create({
      data: {
        fullName: userFullName,
        email: cleanEmail,
        passwordHash: userPasswordHash,
        status: true,
        mustChangePassword: false,
      },
    });

    memoryVerifications.delete(cleanEmail);
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, jwtSecret, { expiresIn: '7d' });

    console.log(`🎉 [Prisma DB] ĐÃ ĐĂNG KÝ TÀI KHOẢN THÀNH CÔNG VÀO POSTGRESQL! ID: ${newUser.id}, Email: ${newUser.email}`);

    return sendSuccess(res, 'Xác thực Gmail thành công! Tài khoản của bạn đã được khởi tạo.', {
      token,
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        status: newUser.status,
        mustChangePassword: newUser.mustChangePassword,
      },
    });
  } catch (createErr: any) {
    console.error('❌ [Prisma DB Error] Không thể lưu tài khoản vào PostgreSQL:', createErr.message);
    return sendError(res, 'Không thể tạo tài khoản vào CSDL PostgreSQL.', [], 500);
  }
}

/**
 * 3. POST /api/v1/auth/login
 * Đăng nhập tiêu chuẩn - Kiểm tra Email & Mật Khẩu Hash trực tiếp trong CSDL PostgreSQL
 */
export async function login(req: AuthenticatedRequest, res: Response) {
  const jwtSecret = process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET || 'super-secret-interior-design-key-2026';
  const { email, password } = req.body;

  // Validate dữ liệu đầu vào
  if (!email || typeof email !== 'string' || !email.trim()) {
    return sendError(res, 'Vui lòng nhập địa chỉ Email đăng nhập.', [], 400);
  }

  if (!password || typeof password !== 'string' || !password.trim()) {
    return sendError(res, 'Vui lòng nhập mật khẩu.', [], 400);
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    // 1. Tìm user trong CSDL PostgreSQL bằng Email
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return sendError(res, 'Email hoặc mật khẩu không chính xác.', [], 401);
    }

    // 2. Kiểm tra trạng thái tài khoản
    if (user.status === false) {
      return sendError(res, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Quản trị viên.', [], 403);
    }

    // 3. So sánh mật khẩu nhập vào với Mật khẩu Hash lưu trong PostgreSQL (Bcrypt)
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return sendError(res, 'Email hoặc mật khẩu không chính xác.', [], 401);
    }

    // 4. Cập nhật thời gian đăng nhập gần nhất
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    }).catch(() => {});

    // 5. Tạo JWT Token bảo mật
    const token = jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: '7d' });

    console.log(`✅ [Auth Success] Đăng nhập thành công tài khoản CSDL PostgreSQL: ${user.email}`);

    return sendSuccess(res, 'Đăng nhập thành công', {
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        status: user.status,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (dbError: any) {
    console.error('❌ [Prisma Login Error]: Lỗi kiểm tra CSDL PostgreSQL:', dbError.message);
    return sendError(res, 'Lỗi kết nối máy chủ cơ sở dữ liệu.', [], 500);
  }
}

/**
 * 4. POST /api/v1/auth/change-password
 * Đổi mật khẩu tài khoản
 */
export async function changePassword(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return sendError(res, 'Yêu cầu xác thực tài khoản.', [], 401);
  }

  const { newPassword } = req.body;

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    return sendError(res, 'Mật khẩu mới phải chứa ít nhất 6 ký tự.', [], 400);
  }

  const newHash = await bcrypt.hash(newPassword, 10);

  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
      },
    });
    return sendSuccess(res, 'Đổi mật khẩu thành công!');
  } catch (err: any) {
    return sendError(res, 'Không thể cập nhật mật khẩu mới vào CSDL.', [], 500);
  }
}

/**
 * 5. GET /api/v1/auth/me
 * Lấy thông tin user hiện tại
 */
export async function getMe(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return sendError(res, 'Yêu cầu xác thực tài khoản.', [], 401);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        avatarUrl: true,
        status: true,
        mustChangePassword: true,
      },
    });

    if (!user) {
      return sendError(res, 'Không tìm thấy tài khoản người dùng.', [], 404);
    }

    return sendSuccess(res, 'Lấy thông tin tài khoản thành công', user);
  } catch (error: any) {
    return sendError(res, 'Lỗi hệ thống CSDL.', [], 500);
  }
}

/**
 * 6. POST /api/v1/auth/logout
 */
export async function logout(_req: AuthenticatedRequest, res: Response) {
  return sendSuccess(res, 'Đăng xuất thành công');
}
