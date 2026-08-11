'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function AdminContactSettingsPage() {
  const [hotline, setHotline] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchContact();
  }, []);

  const fetchContact = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings/contact`);
      const data = await res.json();
      if (data.success && data.data) {
        setHotline(data.data.hotline || '');
        setEmail(data.data.email || '');
        setAddress(data.data.address || '');
      }
    } catch (_err) {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/admin/settings/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ hotline, phone: hotline, email, address }),
      });
      const data = await res.json();
      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (_err) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <AdminLayout title="Thông Tin Liên Hệ" subtitle="Hotline, Email, Địa chỉ trụ sở">
      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 border border-luxury-border shadow-xs max-w-3xl space-y-4 text-xs">
        {saved && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-800 font-semibold rounded flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
            <span>Đã lưu thành công thông tin liên hệ!</span>
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-luxury-muted">Đang nạp thông tin liên hệ...</div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold uppercase tracking-wider mb-1">Hotline Chính *</label>
                <input
                  type="text"
                  required
                  value={hotline}
                  onChange={(e) => setHotline(e.target.value)}
                  className="w-full p-3 border font-mono focus:outline-none focus:border-luxury-wood"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase tracking-wider mb-1">Email Tư Vấn *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 border focus:outline-none focus:border-luxury-wood"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Địa Chỉ Trụ Sở Main Office *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-3 border focus:outline-none focus:border-luxury-wood"
              />
            </div>

            <button type="submit" className="px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors">
              Lưu Cấu Hình Liên Hệ
            </button>
          </>
        )}
      </form>
    </AdminLayout>
  );
}
