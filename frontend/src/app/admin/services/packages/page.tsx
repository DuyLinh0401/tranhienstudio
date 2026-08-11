'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, Star, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface PricingPackageItem {
  id: string;
  name: string;
  price: string;
  description: string;
  isPopular: boolean;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminServicesPackagesPage() {
  const [packages, setPackages] = useState<PricingPackageItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<PricingPackageItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [isPopular, setIsPopular] = useState(false);
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/services/packages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setPackages(data.data);
      }
    } catch (err) {
      console.error('Fetch packages error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingPackage(null);
    setName('');
    setPrice('350.000 đ / m²');
    setDescription('');
    setIsPopular(false);
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (pkg: PricingPackageItem) => {
    setEditingPackage(pkg);
    setName(pkg.name);
    setPrice(pkg.price);
    setDescription(pkg.description);
    setIsPopular(pkg.isPopular);
    setStatus(pkg.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingPackage
      ? `${API_BASE_URL}/admin/services/packages/${editingPackage.id}`
      : `${API_BASE_URL}/admin/services/packages`;
    const method = editingPackage ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), price, description, isPopular, status }),
      });
      const data = await res.json();
      if (data.success) {
        fetchPackages();
        setShowModal(false);
      }
    } catch (err) {
      alert('Lỗi kết nối server');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'ACTIVE' | 'INACTIVE') => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const token = localStorage.getItem('admin_token');

    try {
      const res = await fetch(`${API_BASE_URL}/admin/services/packages/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p)));
      }
    } catch (err) {
      alert('Lỗi đổi trạng thái');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa gói giá này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/services/packages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setPackages((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa gói giá');
    }
  };

  return (
    <AdminLayout title="Quản Lý Gói Giá & Đơn Giá" subtitle="Cấu hình mức giá thiết kế thi công">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Các Gói Giá Dịch Vụ Atelier Arch</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý các gói tiêu chuẩn, cao cấp và gói luxury</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Gói Giá Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách gói giá...</div>
          ) : packages.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có gói giá nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Tên Gói Dịch Vụ</th>
                  <th className="py-3.5 px-4">Đơn Giá Mức Phí</th>
                  <th className="py-3.5 px-4">Mô Tả Quyền Lợi</th>
                  <th className="py-3.5 px-4">Đánh Dấu Nổi Bật</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {packages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark font-serif text-sm">{pkg.name}</td>
                    <td className="py-4 px-4 font-mono font-bold text-luxury-wood">{pkg.price}</td>
                    <td className="py-4 px-4 text-luxury-muted max-w-xs truncate">{pkg.description}</td>
                    <td className="py-4 px-4">
                      {pkg.isPopular ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-amber-100 text-amber-800 rounded">
                          <Star className="w-3 h-3 fill-amber-600 text-amber-600" /> NỔI BẬT
                        </span>
                      ) : (
                        <span className="text-gray-400 text-[11px]">Bình thường</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {pkg.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-green-100 text-green-800 rounded">
                          <CheckCircle2 className="w-3 h-3" /> ACTIVE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-gray-200 text-gray-700 rounded">
                          <XCircle className="w-3 h-3" /> INACTIVE
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleStatus(pkg.id, pkg.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          pkg.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {pkg.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(pkg)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(pkg.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa gói giá"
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

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingPackage ? 'Sửa Gói Giá' : 'Thêm Gói Giá Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cấu hình thông tin gói giá thiết kế thi công</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Gói Dịch Vụ</label>
                <input
                  type="text"
                  required
                  placeholder="Gói Tiêu Chuẩn / Gói Luxury"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Đơn Giá Mức Phí</label>
                <input
                  type="text"
                  required
                  placeholder="350.000 đ / m²"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Mô Tả Quyền Lợi & Hạng Mục</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả các hạng mục hồ sơ bản vẽ bao gồm trong gói..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Đánh Dấu Nổi Bật</label>
                  <select
                    value={isPopular ? 'YES' : 'NO'}
                    onChange={(e) => setIsPopular(e.target.value === 'YES')}
                    className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="NO">Bình thường</option>
                    <option value="YES">Nổi Bật (Popular Badge)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Trạng Thái</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="ACTIVE">ACTIVE (Hiển thị)</option>
                    <option value="INACTIVE">INACTIVE (Ẩn)</option>
                  </select>
                </div>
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
                  {editingPackage ? 'Lưu Cập Nhật' : 'Tạo Mới Gói Giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
