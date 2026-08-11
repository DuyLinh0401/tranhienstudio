'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Trash2, CheckCircle2, XCircle, MapPin, Maximize2, Image as ImageIcon, X } from 'lucide-react';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { API_BASE_URL } from '@/lib/api';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';
import { toast } from '@/components/ui/Toast';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface ProjectItem {
  id: string;
  name: string;
  slug: string;
  location: string;
  area: number;
  bedrooms: number;
  completionYear: number;
  categoryName: string;
  styleName: string;
  coverImage: string;
  content?: string;
  status: 'ACTIVE' | 'INACTIVE';
}

interface OptionItem {
  id: string;
  name: string;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [categories, setCategories] = useState<OptionItem[]>([]);
  const [styles, setStyles] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('520');
  const [bedrooms, setBedrooms] = useState('4');
  const [completionYear, setCompletionYear] = useState('2026');
  const [categoryId, setCategoryId] = useState('');
  const [styleId, setStyleId] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const [resPrj, resCat, resSty] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/projects`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/admin/projects/categories`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/admin/projects/styles`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      const [dataPrj, dataCat, dataSty] = await Promise.all([
        resPrj.json(),
        resCat.json(),
        resSty.json(),
      ]);

      if (dataPrj.success) setProjects(dataPrj.data);
      if (dataCat.success) setCategories(dataCat.data);
      if (dataSty.success) setStyles(dataSty.data);
    } catch (err) {
      console.error('Fetch projects data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingProject(null);
    setName('');
    setSlug('');
    setLocation('Ecopark, Hưng Yên');
    setArea('520');
    setBedrooms('4');
    setCompletionYear('2026');
    setCategoryId(categories[0]?.id || '');
    setStyleId(styles[0]?.id || '');
    setCoverImage('https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop');
    setContent(`
      <h2>1. Ý Tưởng Tinh Tế & Ý Niệm Kiến Trúc</h2>
      <p>Công trình được lên phương án quy hoạch tổng thể bám sát phong cách Minimal Luxury. Không gian mở liên hoàn kết nối phòng khách thông tầng với góc nhìn panorama ra cảnh quan xanh mướt xung quanh.</p>
      
      <h2>2. Giải Pháp Vật Liệu Độc Bản Chế Tác</h2>
      <p>100% đồ nội thất được chế tác từ gỗ óc chó Bắc Mỹ nguyên khối tuyển chọn kỹ lưỡng. Mặt bàn trà & vách tivi sử dụng đá Marble Calacatta nhập khẩu Ý mang lại điểm nhấn xa xỉ và độc tôn.</p>
      
      <h2>3. Các Khu Vực Không Gian Tiêu Biểu</h2>
      <ul>
        <li>Phòng khách thông tầng cao 6.5m đón ánh sáng tự nhiên.</li>
        <li>Phòng bếp & đảo bếp thông minh hiện đại.</li>
        <li>Master Bedroom phong cách Resort 5 sao cao cấp.</li>
      </ul>
    `);
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (prj: ProjectItem) => {
    setEditingProject(prj);
    setName(prj.name);
    setSlug(prj.slug);
    setLocation(prj.location);
    setArea(String(prj.area));
    setBedrooms(String(prj.bedrooms));
    setCompletionYear(String(prj.completionYear));
    setCoverImage(prj.coverImage);
    setContent(prj.content || `
      <h2>1. Tổng Quan Công Trình Kế Thừa Phong Cách Độc Bản</h2>
      <p>Công trình ${prj.name} được đội ngũ Kiến Trúc Sư Atelier Arch hiện thực hóa với sự chỉn chu từng đường nét phào chỉ và tỷ lệ ánh sáng.</p>
    `);
    setStatus(prj.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warning('Vui lòng nhập tên dự án công trình.');
      return;
    }

    const token = localStorage.getItem('admin_token');
    const endpoint = editingProject
      ? `${API_BASE_URL}/admin/projects/${editingProject.id}`
      : `${API_BASE_URL}/admin/projects`;
    const method = editingProject ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || undefined,
          location,
          area: Number(area),
          bedrooms: Number(bedrooms),
          completionYear: Number(completionYear),
          categoryId,
          styleId,
          coverImage,
          content,
          status,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editingProject ? 'Đã cập nhật dự án thành công!' : 'Đã tạo dự án mới thành công!');
        fetchData();
        setShowModal(false);
      } else {
        toast.error(data.message || 'Lỗi lưu dự án');
      }
    } catch (err) {
      toast.error('Lỗi kết nối máy chủ');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'ACTIVE' | 'INACTIVE') => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const token = localStorage.getItem('admin_token');

    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Đã ${nextStatus === 'ACTIVE' ? 'bật' : 'ẩn'} hiển thị dự án`);
        setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p)));
      } else {
        toast.error(data.message || 'Không thể đổi trạng thái');
      }
    } catch (err) {
      toast.error('Lỗi khi đổi trạng thái');
    }
  };

  const confirmDeleteProject = async () => {
    if (!deletingProjectId) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/${deletingProjectId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Đã xóa dự án khỏi hệ thống!');
        setProjects((prev) => prev.filter((p) => p.id !== deletingProjectId));
      } else {
        toast.error(data.message || 'Không thể xóa dự án');
      }
    } catch (err) {
      toast.error('Lỗi khi xóa dự án');
    } finally {
      setDeletingProjectId(null);
    }
  };

  return (
    <AdminLayout title="Quản Lý Dự Án Công Trình" subtitle="Soạn thảo bài viết case study dự án & hình ảnh công trình thực tế">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Sách Công Trình Thực Tế</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý và hiển thị công trình lên website</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Dự Án Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách dự án...</div>
          ) : projects.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có dự án nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Ảnh Bìa</th>
                  <th className="py-3.5 px-4">Tên Dự Án</th>
                  <th className="py-3.5 px-4">Phân Loại / Phong Cách</th>
                  <th className="py-3.5 px-4">Vị Trí & Diện Tích</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {projects.map((prj) => (
                  <tr key={prj.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-16 h-12 border border-luxury-border overflow-hidden bg-gray-100">
                        {prj.coverImage ? (
                          <img src={prj.coverImage} alt={prj.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-luxury-dark font-serif text-sm">
                      {prj.name}
                      <span className="block text-[10px] font-mono text-luxury-muted font-normal mt-0.5">/{prj.slug}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-luxury-dark block">{prj.categoryName}</span>
                      <span className="text-[11px] text-luxury-wood uppercase">{prj.styleName}</span>
                    </td>
                    <td className="py-4 px-4 text-luxury-muted">
                      <span className="flex items-center gap-1 font-medium text-luxury-dark">
                        <MapPin className="w-3 h-3 text-luxury-wood" /> {prj.location}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[11px] mt-0.5">
                        <Maximize2 className="w-3 h-3 text-luxury-wood" /> {prj.area} m² • {prj.completionYear}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {prj.status === 'ACTIVE' ? (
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
                        onClick={() => handleToggleStatus(prj.id, prj.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          prj.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {prj.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(prj)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa Bài Dự Án
                      </button>

                      <button
                        onClick={() => setDeletingProjectId(prj.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa dự án"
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

      {/* Professional WYSIWYG Editor Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-4xl w-full my-8 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold p-2">
              <X className="w-6 h-6" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-1 text-luxury-dark">
              {editingProject ? 'Soạn Thảo Bài Viết Dự Án Công Trình (WYSIWYG)' : 'Thêm Dự Án Công Trình & Case Study Mới'}
            </h3>
            <p className="text-xs text-luxury-muted mb-6">Trình soạn thảo trực quan giúp đăng tải bài viết công trình đẹp & sang trọng như một tạp chí kiến trúc</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Dự Án Công Trình *</label>
                <input
                  type="text"
                  required
                  placeholder="Biệt Thự Đơn Lập Ecopark Grand Island"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold text-sm focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">URL Slug</label>
                  <input
                    type="text"
                    placeholder="biet-thu-ecopark-grand"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full p-3 border text-xs font-mono bg-cream-50 focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Vị Trí Công Trình</label>
                  <input
                    type="text"
                    placeholder="Ecopark, Hưng Yên"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Diện Tích (m²)</label>
                  <input
                    type="number"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Số Phòng Ngủ</label>
                  <input
                    type="number"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Năm Bàn Giao</label>
                  <input
                    type="number"
                    value={completionYear}
                    onChange={(e) => setCompletionYear(e.target.value)}
                    className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Loại Công Trình</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-3 border text-xs bg-white font-medium focus:outline-none focus:border-luxury-wood"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Phong Cách Thiết Kế</label>
                  <select
                    value={styleId}
                    onChange={(e) => setStyleId(e.target.value)}
                    className="w-full p-3 border text-xs bg-white font-medium focus:outline-none focus:border-luxury-wood"
                  >
                    {styles.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cloudinary Multi-Image Uploader (Max 5 files) */}
              <CloudinaryImageUploader
                onUploadSuccess={(urls) => {
                  if (urls.length > 0) setCoverImage(urls[0]);
                }}
                maxFiles={5}
                label="Tải Ảnh Dự Án Lên Cloudinary CDN (Tối Đa 5 Ảnh)"
              />

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Link Ảnh Bìa Dự Án (Cloudinary / Image URL)</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="https://res.cloudinary.com/..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="flex-grow p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                  />
                  {coverImage && (
                    <div className="w-16 h-11 border border-luxury-border overflow-hidden shrink-0 bg-cream-100">
                      <img src={coverImage} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Professional WYSIWYG Editor Component */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                  Bài Viết Chi Tiết Case Study Công Trình (Soạn Thảo Trực Quan Sang Trọng)
                </label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Nhập bài viết thuyết minh ý tưởng thiết kế, giải pháp vật liệu, chia sẻ quá trình thi công..."
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Trạng Thái Hiển Thị</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                >
                  <option value="ACTIVE">ACTIVE (Hiển thị công khai)</option>
                  <option value="INACTIVE">INACTIVE (Ẩn)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border text-xs uppercase tracking-wider font-semibold hover:bg-gray-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                >
                  {editingProject ? 'Lưu Bài Dự Án' : 'Tạo Dự Án Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modern Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deletingProjectId}
        title="Xác Nhận Xóa Dự Án Công Trình"
        message="Bạn có chắc chắn muốn xóa dự án công trình này khỏi hệ thống? Thao tác này không thể hoàn tác."
        confirmText="Xác Nhận Xóa"
        cancelText="Hủy Thao Tác"
        isDanger={true}
        onConfirm={confirmDeleteProject}
        onCancel={() => setDeletingProjectId(null)}
      />
    </AdminLayout>
  );
}
