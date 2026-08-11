'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  Users,
  CheckCircle,
  Clock,
  MessageSquare,
  Search,
  Plus,
  Filter,
  Eye,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface LeadNote {
  id: string;
  content: string;
  createdAt: string;
  user?: { fullName: string };
}

interface Lead {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  propertyType?: string;
  area?: number;
  budgetMin?: number;
  message?: string;
  status: 'NEW' | 'CONTACTED' | 'CONSULTING' | 'QUOTED' | 'COMPLETED' | 'REJECTED';
  createdAt: string;
  notes?: LeadNote[];
}

const STATUS_BADGES: Record<string, { label: string; bg: string; text: string }> = {
  NEW: { label: 'NEW - Mới', bg: 'bg-blue-100', text: 'text-blue-800' },
  CONTACTED: { label: 'CONTACTED - Đã liên hệ', bg: 'bg-yellow-100', text: 'text-yellow-800' },
  CONSULTING: { label: 'CONSULTING - Đang tư vấn', bg: 'bg-purple-100', text: 'text-purple-800' },
  QUOTED: { label: 'QUOTED - Đã báo giá', bg: 'bg-orange-100', text: 'text-orange-800' },
  COMPLETED: { label: 'COMPLETED - Thành công', bg: 'bg-green-100', text: 'text-green-800' },
  REJECTED: { label: 'REJECTED - Hủy/Từ chối', bg: 'bg-red-100', text: 'text-red-800' },
};

export default function AdminDashboardPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [newNoteContent, setNewNoteContent] = useState('');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/admin/leads?limit=50`;
      if (statusFilter !== 'ALL') url += `&status=${statusFilter}`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setLeads(data.data);
      }
    } catch (err) {
      console.error('Fetch leads error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status: newStatus as any } : l))
        );
        if (selectedLead && selectedLead.id === leadId) {
          setSelectedLead((prev) => (prev ? { ...prev, status: newStatus as any } : null));
        }
      }
    } catch (err) {
      alert('Lỗi cập nhật trạng thái');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !newNoteContent.trim()) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/leads/${selectedLead.id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newNoteContent }),
      });
      const data = await res.json();
      if (data.success) {
        const addedNote = data.data;
        const updatedNotes = [addedNote, ...(selectedLead.notes || [])];
        setSelectedLead({ ...selectedLead, notes: updatedNotes });
        setLeads((prev) =>
          prev.map((l) => (l.id === selectedLead.id ? { ...l, notes: updatedNotes } : l))
        );
        setNewNoteContent('');
      }
    } catch (err) {
      alert('Lỗi thêm ghi chú');
    }
  };

  // Metrics
  const totalLeads = leads.length;
  const newCount = leads.filter((l) => l.status === 'NEW').length;
  const consultingCount = leads.filter((l) => l.status === 'CONSULTING' || l.status === 'CONTACTED').length;
  const completedCount = leads.filter((l) => l.status === 'COMPLETED').length;

  return (
    <AdminLayout title="Quản Lý Yêu Cầu Tư Vấn (Leads CRM)" subtitle="Theo dõi và tiếp nhận yêu cầu từ khách hàng">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 border border-luxury-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-luxury-muted">Tổng Yêu Cầu</p>
            <span className="font-serif text-3xl font-bold text-luxury-dark mt-1 block">{totalLeads}</span>
          </div>
          <Users className="w-8 h-8 text-luxury-wood opacity-80" />
        </div>

        <div className="bg-white p-6 border border-blue-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-blue-700 font-semibold">Cần Xử Lý Mới (NEW)</p>
            <span className="font-serif text-3xl font-bold text-blue-900 mt-1 block">{newCount}</span>
          </div>
          <Clock className="w-8 h-8 text-blue-600 opacity-80" />
        </div>

        <div className="bg-white p-6 border border-purple-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-purple-700 font-semibold">Đang Tư Vấn</p>
            <span className="font-serif text-3xl font-bold text-purple-900 mt-1 block">{consultingCount}</span>
          </div>
          <MessageSquare className="w-8 h-8 text-purple-600 opacity-80" />
        </div>

        <div className="bg-white p-6 border border-green-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-green-700 font-semibold">Hoàn Thành (Chốt)</p>
            <span className="font-serif text-3xl font-bold text-green-900 mt-1 block">{completedCount}</span>
          </div>
          <CheckCircle className="w-8 h-8 text-green-600 opacity-80" />
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 border border-luxury-border shadow-xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-luxury-muted shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-wider">Lọc trạng thái:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="NEW">NEW - Mới</option>
            <option value="CONTACTED">CONTACTED - Đã liên hệ</option>
            <option value="CONSULTING">CONSULTING - Đang tư vấn</option>
            <option value="QUOTED">QUOTED - Đã báo giá</option>
            <option value="COMPLETED">COMPLETED - Thành công</option>
            <option value="REJECTED">REJECTED - Hủy/Từ chối</option>
          </select>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Tìm tên, SĐT..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
            />
            <Search className="w-3.5 h-3.5 text-luxury-muted absolute left-3 top-3" />
          </div>
          <button
            onClick={() => fetchLeads()}
            className="px-4 py-2 bg-luxury-dark text-white text-xs uppercase tracking-wider font-semibold hover:bg-luxury-wood transition-colors shrink-0"
          >
            Lọc Dữ Liệu
          </button>
        </div>
      </div>

      {/* Leads Data Table */}
      <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách Yêu cầu tư vấn...</div>
        ) : leads.length === 0 ? (
          <div className="py-12 text-center text-xs text-luxury-muted">Không tìm thấy yêu cầu tư vấn nào.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
              <tr>
                <th className="py-3.5 px-4">Khách Hàng</th>
                <th className="py-3.5 px-4">Số Điện Thoại</th>
                <th className="py-3.5 px-4">Công Trình</th>
                <th className="py-3.5 px-4">Diện Tích</th>
                <th className="py-3.5 px-4">Trạng Thái</th>
                <th className="py-3.5 px-4">Ngày Gửi</th>
                <th className="py-3.5 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-border/50">
              {leads.map((lead) => {
                const badge = STATUS_BADGES[lead.status] || STATUS_BADGES.NEW;
                return (
                  <tr key={lead.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark">
                      {lead.fullName}
                      {lead.email && <div className="text-[11px] font-normal text-luxury-muted">{lead.email}</div>}
                    </td>
                    <td className="py-4 px-4 font-medium">{lead.phone}</td>
                    <td className="py-4 px-4">{lead.propertyType || '-'}</td>
                    <td className="py-4 px-4">{lead.area ? `${lead.area} m²` : '-'}</td>
                    <td className="py-4 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded ${badge.bg} ${badge.text} border-none focus:outline-none cursor-pointer`}
                      >
                        <option value="NEW">NEW - Mới</option>
                        <option value="CONTACTED">CONTACTED - Đã liên hệ</option>
                        <option value="CONSULTING">CONSULTING - Đang tư vấn</option>
                        <option value="QUOTED">QUOTED - Đã báo giá</option>
                        <option value="COMPLETED">COMPLETED - Thành công</option>
                        <option value="REJECTED">REJECTED - Hủy/Từ chối</option>
                      </select>
                    </td>
                    <td className="py-4 px-4 text-luxury-muted">
                      {new Date(lead.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-luxury-wood hover:underline"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Chi Tiết & Ghi Chú</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Lead Details & Notes Drawer / Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full border border-luxury-border shadow-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={() => setSelectedLead(null)}
              className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold text-lg"
            >
              ✕
            </button>

            <h3 className="font-serif text-2xl font-semibold border-b border-luxury-border pb-3 mb-6">
              Chi Tiết Yêu Cầu: {selectedLead.fullName}
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-cream-100 p-4 border border-luxury-border">
              <div>
                <strong>Số điện thoại:</strong> {selectedLead.phone}
              </div>
              <div>
                <strong>Email:</strong> {selectedLead.email || 'Không có'}
              </div>
              <div>
                <strong>Loại công trình:</strong> {selectedLead.propertyType || 'Không rõ'}
              </div>
              <div>
                <strong>Diện tích:</strong> {selectedLead.area ? `${selectedLead.area} m²` : 'Chưa nhập'}
              </div>
              <div className="col-span-2">
                <strong>Nội dung yêu cầu:</strong>
                <p className="text-luxury-muted mt-1 bg-white p-3 border border-luxury-border font-light">
                  {selectedLead.message || 'Không có ghi chú thêm từ khách hàng.'}
                </p>
              </div>
            </div>

            {/* Notes History */}
            <div className="border-t border-luxury-border pt-6">
              <h4 className="font-serif text-lg font-semibold mb-4 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-luxury-wood" />
                <span>Nhật Ký Ghi Chú Tư Vấn</span>
              </h4>

              <form onSubmit={handleAddNote} className="flex gap-2 mb-6">
                <input
                  type="text"
                  placeholder="Thêm ghi chú nội bộ (VD: Khách hẹn khảo sát thứ 7...)"
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  className="flex-grow px-3 py-2 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-luxury-dark text-white text-xs uppercase tracking-wider font-semibold hover:bg-luxury-wood transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Lưu Ghi Chú</span>
                </button>
              </form>

              <div className="space-y-3 max-h-48 overflow-y-auto">
                {selectedLead.notes && selectedLead.notes.length > 0 ? (
                  selectedLead.notes.map((note) => (
                    <div key={note.id} className="p-3 bg-cream-50 border border-luxury-border/60 text-xs">
                      <div className="flex justify-between text-[11px] text-luxury-muted mb-1">
                        <span>{note.user?.fullName || 'Quản trị viên'}</span>
                        <span>{new Date(note.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                      <p className="text-luxury-dark font-medium">{note.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-luxury-muted italic">Chưa có ghi chú nội bộ nào.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
