'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function ForceChangePasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    const token = localStorage.getItem('admin_token');
    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Đổi mật khẩu thất bại.');
      }

      // Clear mustChangePassword flag in local user state
      const userStr = localStorage.getItem('admin_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.mustChangePassword = false;
        localStorage.setItem('admin_user', JSON.stringify(user));
      }

      router.push('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi hệ thống khi cập nhật mật khẩu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-dark flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute w-96 h-96 bg-luxury-wood/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-cream-100 p-8 md:p-10 border border-luxury-border shadow-2xl relative z-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 border border-luxury-wood text-luxury-dark flex items-center justify-center font-serif text-2xl font-bold mx-auto mb-3">
            A
          </div>
          <h1 className="font-serif text-3xl font-normal text-luxury-dark">Đổi Mật Khẩu Lần Đầu</h1>
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded flex items-center gap-2 text-left">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Tài khoản của bạn được cấp bằng mật khẩu tạm thời. Để bảo mật, vui lòng thiết lập mật khẩu mới trước khi tiếp tục.</span>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
              Mật Khẩu Mới
            </label>
            <div className="relative">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-border text-xs text-luxury-dark focus:outline-none focus:border-luxury-wood"
              />
              <Lock className="w-4 h-4 text-luxury-muted absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
              Xác Nhận Mật Khẩu Mới
            </label>
            <div className="relative">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Nhập lại mật khẩu mới"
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
                <span>Đang Cập Nhật...</span>
              ) : (
                <>
                  <span>Lưu Mật Khẩu & Vào Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
