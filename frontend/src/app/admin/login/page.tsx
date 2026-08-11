'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('admin@interior.com');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Đăng nhập không thành công.');
      }

      localStorage.setItem('admin_token', data.data.token);
      localStorage.setItem('admin_user', JSON.stringify(data.data.user));

      if (data.data.user?.mustChangePassword) {
        router.push('/admin/force-change-password');
      } else {
        router.push('/admin/dashboard');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi kết nối server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-dark flex items-center justify-center p-6 relative overflow-hidden">
      {/* Accent Background Glow */}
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
          <h1 className="font-serif text-3xl font-normal text-luxury-dark">Trần Hiển Admin</h1>
          <p className="text-xs text-luxury-muted mt-1 font-light">
            Hệ thống Quản trị & Quản lý Yêu cầu Tư vấn
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
              Email Quản Trị
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-border text-xs text-luxury-dark focus:outline-none focus:border-luxury-wood"
                placeholder="admin@interior.com"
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
                className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-border text-xs text-luxury-dark focus:outline-none focus:border-luxury-wood"
                placeholder="••••••••"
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
                <span>Đang Xác Thực...</span>
              ) : (
                <>
                  <span>Đăng Nhập Admin</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-xs">
          <span className="text-luxury-muted">Chưa có tài khoản? </span>
          <Link href="/admin/register" className="font-semibold text-luxury-wood hover:underline">
            Đăng ký bằng Gmail ngay
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-luxury-border/60 text-center text-[11px] text-luxury-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-luxury-wood" />
          <span>Bảo mật hệ thống Admin Trần Hiển Interior Design</span>
        </div>
      </div>
    </div>
  );
}
