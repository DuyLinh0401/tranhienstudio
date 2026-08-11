'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface ProcessStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminWorkProcessesPage() {
  const [steps, setSteps] = useState<ProcessStep[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingStep, setEditingStep] = useState<ProcessStep | null>(null);

  // Form Fields
  const [stepNumber, setStepNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchWorkProcesses();
  }, []);

  const fetchWorkProcesses = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/work-processes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSteps(data.data);
      }
    } catch (err) {
      console.error('Fetch work processes error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingStep(null);
    setStepNumber(steps.length + 1);
    setTitle('');
    setDescription('');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (s: ProcessStep) => {
    setEditingStep(s);
    setStepNumber(s.stepNumber);
    setTitle(s.title);
    setDescription(s.description);
    setStatus(s.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingStep
      ? `${API_BASE_URL}/admin/work-processes/${editingStep.id}`
      : `${API_BASE_URL}/admin/work-processes`;
    const method = editingStep ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stepNumber, title: title.trim(), description, status }),
      });
      const data = await res.json();
      if (data.success) {
        fetchWorkProcesses();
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
      const res = await fetch(`${API_BASE_URL}/admin/work-processes/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
      }
    } catch (err) {
      alert('Lỗi đổi trạng thái');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bước quy trình này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/work-processes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSteps((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa bước');
    }
  };

  return (
    <AdminLayout title="Quy Trình Làm Việc 5 Bước" subtitle="Quản lý các bước quy trình thiết kế">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Các Bước Quy Trình Thi Công</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Cấu hình các bước thực hiện công trình</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Bước Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải quy trình...</div>
          ) : steps.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có bước quy trình nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Thứ Tự Bước</th>
                  <th className="py-3.5 px-4">Tiêu Đề Bước Quy Trình</th>
                  <th className="py-3.5 px-4">Mô Tả Bước</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {steps.map((s) => (
                  <tr key={s.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-serif font-bold text-base text-luxury-wood">0{s.stepNumber}</td>
                    <td className="py-4 px-4 font-serif font-semibold text-luxury-dark">{s.title}</td>
                    <td className="py-4 px-4 text-luxury-muted max-w-xs">{s.description}</td>
                    <td className="py-4 px-4">
                      {s.status === 'ACTIVE' ? (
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
                        onClick={() => handleToggleStatus(s.id, s.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          s.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {s.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa bước"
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

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingStep ? 'Sửa Bước Quy Trình' : 'Thêm Bước Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cấu hình các bước thực hiện công trình</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Thứ Tự Bước</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={stepNumber}
                    onChange={(e) => setStepNumber(Number(e.target.value))}
                    className="w-full p-3 border text-xs font-serif font-bold text-luxury-wood focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tiêu Đề Bước</label>
                  <input
                    type="text"
                    required
                    placeholder="Khảo Sát & Tư Vấn Hiện Trạng"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Mô Tả Bước Thực Hiện</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Mô tả nội dung các công việc trong bước này..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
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
                  {editingStep ? 'Lưu Cập Nhật' : 'Tạo Mới Quy Trình'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
