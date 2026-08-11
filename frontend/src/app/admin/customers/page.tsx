'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  leadsCount: number;
  notes: string;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/customers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCustomers(data.data);
      }
    } catch (err) {
      console.error('Fetch customers error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (c: CustomerItem) => {
    setEditingCustomer(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setAddress(c.address);
    setNotes(c.notes);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingCustomer
      ? `${API_BASE_URL}/admin/customers/${editingCustomer.id}`
      : `${API_BASE_URL}/admin/customers`;
    const method = editingCustomer ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), phone, email, address, notes }),
      });
      const data = await res.json();
      if (data.success) {
        fetchCustomers();
        setShowModal(false);
      }
    } catch (err) {
      alert('Lỗi kết nối server');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa hồ sơ khách hàng này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/customers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCustomers((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa khách hàng');
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout title="Danh Sách Khách Hàng" subtitle="Quản lý thông tin gia chủ">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Tìm tên, SĐT khách hàng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
            />
            <Search className="w-3.5 h-3.5 text-luxury-muted absolute left-3 top-3.5" />
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Khách Hàng Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách khách hàng...</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có hồ sơ khách hàng nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Họ Và Tên Gia Chủ</th>
                  <th className="py-3.5 px-4">Số Điện Thoại</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Địa Chỉ Công Trình</th>
                  <th className="py-3.5 px-4">Số Yêu Cầu Lead</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark font-serif text-sm">{c.name}</td>
                    <td className="py-4 px-4 font-mono font-medium">{c.phone}</td>
                    <td className="py-4 px-4 text-luxury-muted">{c.email || '-'}</td>
                    <td className="py-4 px-4 text-luxury-muted max-w-xs truncate">{c.address || '-'}</td>
                    <td className="py-4 px-4 font-bold text-luxury-wood">{c.leadsCount} yêu cầu</td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa hồ sơ"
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

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-lg w-full relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingCustomer ? 'Sửa Khách Hàng' : 'Thêm Khách Hàng Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cập nhật hồ sơ thông tin gia chủ</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Họ Và Tên Gia Chủ</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn Hùng"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Số Điện Thoại</label>
                  <input
                    type="tel"
                    required
                    placeholder="0988112233"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="khachhang@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Địa Chỉ Công Trình</label>
                <input
                  type="text"
                  placeholder="Biệt thự Ecopark Grand..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Ghi Chú Nhu Cầu Tóm Tắt</label>
                <textarea
                  rows={3}
                  placeholder="Ghi chú về phong cách yêu thích, ngân sách dự kiến..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 border text-xs uppercase tracking-wider font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors"
                >
                  {editingCustomer ? 'Lưu Cập Nhật' : 'Tạo Mới Khách Hàng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
