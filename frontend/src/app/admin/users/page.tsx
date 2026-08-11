'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Users, UserPlus, ShieldAlert, ShieldCheck, Trash2, Mail, CheckCircle2, KeyRound } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  status: boolean;
  mustChangePassword?: boolean;
  lastLoginAt?: string;
  createdAt: string;
  role?: { name: string; code: string };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGrantModal, setShowGrantModal] = useState(false);

  // Grant Modal Form State
  const [grantFullName, setGrantFullName] = useState('');
  const [grantEmail, setGrantEmail] = useState('');
  const [grantRole, setGrantRole] = useState('Quản trị viên');
  const [submitting, setSubmitting] = useState(false);
  const [grantedResult, setGrantedResult] = useState<{ email: string; tempPass: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGrantUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantFullName.trim() || !grantEmail.trim()) return;

    const token = localStorage.getItem('admin_token');
    setSubmitting(true);
    setGrantedResult(null);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/grant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: grantFullName.trim(),
          email: grantEmail.trim(),
          roleName: grantRole,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setGrantedResult({
          email: grantEmail.trim(),
          tempPass: data.data.tempPassword || 'Arch@8f2k',
        });
        fetchUsers();
        setGrantFullName('');
        setGrantEmail('');
      } else {
        alert(data.message || 'Không thể cấp tài khoản.');
      }
    } catch (err) {
      alert('Lỗi khi gửi yêu cầu cấp tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleBan = async (userId: string, currentStatus: boolean) => {
    const actionText = currentStatus ? 'khóa (Ban)' : 'mở khóa (Unban)';
    if (!confirm(`Bạn có chắc chắn muốn ${actionText} tài khoản này?`)) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/ban`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: !currentStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: !currentStatus } : u))
        );
      }
    } catch (err) {
      alert('Lỗi khi đổi trạng thái tài khoản.');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tài khoản này khỏi hệ thống?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      }
    } catch (err) {
      alert('Lỗi xóa tài khoản.');
    }
  };

  return (
    <AdminLayout title="Quản Lý Tài Khoản Admin & User" subtitle="Cấp tài khoản mới, Ban/Unban và phân quyền hệ thống">
      <div className="space-y-6">
        {/* Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Sách Tài Khoản Hệ Thống</h2>
            <p className="text-xs text-luxury-muted mt-0.5">
              Quản lý danh sách các tài khoản quản trị, nhân viên và người dùng đã đăng ký
            </p>
          </div>

          <button
            onClick={() => {
              setGrantedResult(null);
              setShowGrantModal(true);
            }}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cấp Tài Khoản Mới qua Gmail</span>
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách tài khoản...</div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có tài khoản nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Họ Và Tên</th>
                  <th className="py-3.5 px-4">Gmail / Email</th>
                  <th className="py-3.5 px-4">Vai Trò</th>
                  <th className="py-3.5 px-4">Trạng Thái (Ban/Active)</th>
                  <th className="py-3.5 px-4">Đổi Mật Khẩu Lần Đầu</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark">{user.fullName}</td>
                    <td className="py-4 px-4 font-mono text-luxury-muted">{user.email}</td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 text-[10px] uppercase font-semibold bg-cream-200 border border-luxury-border">
                        {user.role?.name || 'Quản trị viên'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {user.status ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-green-100 text-green-800 rounded">
                          <ShieldCheck className="w-3 h-3" /> ACTIVE (Hoạt động)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-red-100 text-red-800 rounded">
                          <ShieldAlert className="w-3 h-3" /> BANNED (Đã khóa)
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {user.mustChangePassword ? (
                        <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 border border-amber-200">
                          Cần đổi lần đầu
                        </span>
                      ) : (
                        <span className="text-[11px] text-gray-400">Đã an toàn</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleBan(user.id, user.status)}
                        className={`px-2.5 py-1 text-[11px] font-semibold transition-colors border ${
                          user.status
                            ? 'border-red-300 text-red-700 hover:bg-red-50'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {user.status ? 'Khóa (Ban)' : 'Mở khóa (Unban)'}
                      </button>

                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa tài khoản"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Grant Account Modal */}
      {showGrantModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-lg w-full relative">
            <button
              onClick={() => setShowGrantModal(false)}
              className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold"
            >
              ✕
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-2">Cấp Tài Khoản Mới Với Mật Khẩu Tạm</h3>
            <p className="text-xs text-luxury-muted mb-6">
              Hệ thống sẽ sinh ngẫu nhiên 1 mật khẩu tạm thời và gửi email thông báo kèm hướng dẫn đến Gmail của người dùng.
            </p>

            {grantedResult ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded space-y-3 mb-6">
                <div className="flex items-center gap-2 text-green-800 font-semibold text-xs">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                  <span>Đã cấp tài khoản & gửi Gmail thành công!</span>
                </div>
                <div className="text-xs text-green-900 bg-white p-3 border border-green-200 space-y-1 font-mono">
                  <p>Gmail: {grantedResult.email}</p>
                  <p>Mật khẩu tạm thời: <strong className="text-luxury-wood text-sm">{grantedResult.tempPass}</strong></p>
                </div>
                <p className="text-[11px] text-green-700 italic">
                  Người dùng khi đăng nhập lần đầu tiên sẽ bị bắt buộc đổi sang mật khẩu mới.
                </p>
                <button
                  onClick={() => setGrantedResult(null)}
                  className="w-full py-2 bg-green-700 text-white text-xs uppercase font-semibold hover:bg-green-800"
                >
                  Cấp Thêm Tài Khoản Khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleGrantUser} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Họ Và Tên Người Dùng
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Lê Hoàng Nam"
                    value={grantFullName}
                    onChange={(e) => setGrantFullName(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Địa Chỉ Gmail Đăng Nhập
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="nhanvien@gmail.com"
                    value={grantEmail}
                    onChange={(e) => setGrantEmail(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Vai Trò Phân Quyền
                  </label>
                  <select
                    value={grantRole}
                    onChange={(e) => setGrantRole(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  >
                    <option value="Quản trị viên">Quản trị viên (Admin)</option>
                    <option value="Kiến Trúc Sư">Kiến Trúc Sư (Architect Staff)</option>
                    <option value="Biên Tập Viên">Biên Tập Viên (Editor CMS)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setShowGrantModal(false)}
                    className="px-4 py-2.5 border text-xs uppercase tracking-wider font-semibold"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Đang Tạo & Gửi Mail...' : 'Cấp Tài Khoản & Gửi Mail'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
