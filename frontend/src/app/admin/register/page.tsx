'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, ArrowRight, ShieldCheck, CheckCircle2, KeyRound, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2 Form State
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Resend Cooldown Countdown Timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Step 1: Send OTP to Gmail
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cooldown > 0) return;

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register-send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Không thể gửi mã OTP xác thực.');
      }

      setSuccessMsg(data.message);
      setCooldown(60); // Start 60s cooldown timer
      setStep(2);
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi gửi mã xác thực.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify 6-digit OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register-verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otpCode }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Mã OTP không hợp lệ.');
      }

      localStorage.setItem('admin_token', data.data.token);
      localStorage.setItem('admin_user', JSON.stringify(data.data.user));

      router.push('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Xác thực mã OTP thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-dark flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute w-96 h-96 bg-luxury-wood/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-cream-100 p-8 md:p-10 border border-luxury-border shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-3 flex items-center justify-center">
            <img
              src="/imgs/logoIco.png"
              alt="Trần Hiển Interior Design Logo"
              className="w-14 h-14 object-contain"
            />
          </div>
          <h1 className="font-serif text-3xl font-normal text-luxury-dark">Đăng Ký Tài Khoản Admin</h1>
          <p className="text-xs text-luxury-muted mt-1 font-light">
            {step === 1 ? 'Tạo tài khoản quản trị bằng địa chỉ Gmail của bạn' : 'Xác thực mã OTP 6 chữ số từ Gmail'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {step === 1 ? (
          /* STEP 1 FORM: Fill Registration Details */
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                Họ Và Tên
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-border text-xs text-luxury-dark focus:outline-none focus:border-luxury-wood"
                />
                <User className="w-4 h-4 text-luxury-muted absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                Địa Chỉ Gmail
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="ten-ban@gmail.com"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-border text-xs text-luxury-dark focus:outline-none focus:border-luxury-wood"
                />
                <Mail className="w-4 h-4 text-luxury-muted absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                Mật Khẩu
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-border text-xs text-luxury-dark focus:outline-none focus:border-luxury-wood"
                />
                <Lock className="w-4 h-4 text-luxury-muted absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-luxury-dark text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
              >
                {isLoading ? (
                  <span>Đang Gửi Mã OTP...</span>
                ) : (
                  <>
                    <span>Gửi Mã Xác Thực qua Gmail</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* STEP 2 FORM: Enter 6-digit OTP */
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="p-3 bg-cream-50 border border-luxury-border text-xs text-luxury-muted text-center">
              Mã OTP đã được gửi đến: <strong className="text-luxury-dark">{email}</strong>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2 text-center">
                Nhập Mã OTP 6 Chữ Số (Bảo Mật Bcrypt)
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  required
                  placeholder="123456"
                  className="w-full py-3 text-center text-2xl font-bold tracking-[0.4em] bg-white border border-luxury-border text-luxury-dark focus:outline-none focus:border-luxury-wood font-mono"
                />
                <KeyRound className="w-4 h-4 text-luxury-muted absolute left-4 top-4" />
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={isLoading || otpCode.length !== 6}
                className="w-full py-3.5 bg-luxury-dark text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
              >
                {isLoading ? (
                  <span>Đang Kích Hoạt...</span>
                ) : (
                  <>
                    <span>Xác Nhận & Kích Hoạt Tài Khoản</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSendOtp()}
                disabled={cooldown > 0 || isLoading}
                className="w-full py-2.5 bg-transparent border border-luxury-border text-luxury-dark text-xs uppercase tracking-wider font-medium hover:bg-white transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{cooldown > 0 ? `Gửi Lại Mã Sau ${cooldown}s` : 'Gửi Lại Mã OTP Mới'}</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-luxury-border/60 text-center text-xs">
          <span className="text-luxury-muted">Đã có tài khoản? </span>
          <Link href="/admin/login" className="font-semibold text-luxury-wood hover:underline">
            Đăng nhập tại đây
          </Link>
        </div>
      </div>
    </div>
  );
}
