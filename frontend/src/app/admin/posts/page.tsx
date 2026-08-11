'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { toast } from '@/components/ui/Toast';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { API_BASE_URL } from '@/lib/api';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  X,
  Tag as TagIcon,
  Image as ImageIcon,
} from 'lucide-react';

interface PostItem {
  id: string;
  title: string;
  slug: string;
  categoryId?: string;
  category: string;
  tags?: string[];
  tagIds?: string[];
  author: string;
  thumbnail: string;
  excerpt: string;
  content: string;
  status: 'PUBLISHED' | 'DRAFT';
  views: number;
  createdAt: string;
}

interface CategoryOption {
  id: string;
  name: string;
}

interface TagOption {
  id: string;
  name: string;
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<CategoryOption[]>([]);
  const [tagsList, setTagsList] = useState<TagOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Form Drawer State
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [author, setAuthor] = useState('KTS. Lê Hoàng Nam');
  const [thumbnail, setThumbnail] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'PUBLISHED' | 'DRAFT'>('PUBLISHED');
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminPosts();
    fetchCategories();
    fetchTags();
  }, []);

  const getAuthToken = () => {
    return localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
  };

  const fetchAdminPosts = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/admin/posts`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPosts(data.data);
      } else {
        setPosts([]);
      }
    } catch (_err) {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/admin/posts/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setCategoriesList(data.data);
      }
    } catch (_err) {
      setCategoriesList([]);
    }
  };

  const fetchTags = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/admin/posts/tags`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setTagsList(data.data);
      }
    } catch (_err) {
      setTagsList([]);
    }
  };

  // Helper auto generate slug
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!editingPost) {
      const generatedSlug = newTitle
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setSlug(generatedSlug);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setTitle('');
    setSlug('');
    setCategoryId(categoriesList[0]?.id || '');
    setSelectedTagIds([]);
    setAuthor('KTS. Lê Hoàng Nam');
    setThumbnail('');
    setExcerpt('');
    setContent('');
    setStatus('PUBLISHED');
    setShowDrawer(true);
  };

  const handleOpenEditModal = (post: PostItem) => {
    setEditingPost(post);
    setTitle(post.title);
    setSlug(post.slug);
    setCategoryId(post.categoryId || categoriesList[0]?.id || '');
    setSelectedTagIds(post.tagIds || []);
    setAuthor(post.author);
    setThumbnail(post.thumbnail);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setStatus(post.status);
    setShowDrawer(true);
  };

  const toggleTagSelection = (tId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tId) ? prev.filter((id) => id !== tId) : [...prev, tId]
    );
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.warning('Vui lòng nhập tiêu đề bài viết.');
      return;
    }

    const token = getAuthToken();
    const payload = {
      title: title.trim(),
      slug: slug.trim() || 'bai-viet-moi',
      categoryId: categoryId || null,
      tagIds: selectedTagIds,
      author,
      thumbnail,
      summary: excerpt,
      content: content || '',
      status,
    };

    try {
      if (editingPost) {
        // Update existing post in PostgreSQL DB
        const res = await fetch(`${API_BASE_URL}/admin/posts/${editingPost.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          toast.success('Đã cập nhật bài viết thành công!');
          fetchAdminPosts();
          setShowDrawer(false);
        } else {
          toast.error(data.message || 'Lỗi cập nhật bài viết');
        }
      } else {
        // Create new post in PostgreSQL DB
        const res = await fetch(`${API_BASE_URL}/admin/posts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          toast.success('Đã tạo bài viết mới thành công!');
          fetchAdminPosts();
          setShowDrawer(false);
        } else {
          toast.error(data.message || 'Lỗi tạo bài viết');
        }
      }
    } catch (_err) {
      toast.error('Lỗi kết nối máy chủ khi lưu bài viết.');
    }
  };

  const confirmDeletePost = async () => {
    if (!deletingPostId) return;

    const token = getAuthToken();
    try {
      const res = await fetch(`${API_BASE_URL}/admin/posts/${deletingPostId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Đã xóa bài viết khỏi hệ thống!');
      } else {
        toast.error(data.message || 'Không thể xóa bài viết');
      }
      fetchAdminPosts();
    } catch (_err) {
      toast.error('Lỗi khi xóa bài viết');
      fetchAdminPosts();
    } finally {
      setDeletingPostId(null);
    }
  };

  // Filtered posts logic
  const filteredPosts = posts.filter((post) => {
    const matchCategory = categoryFilter === 'ALL' || post.category === categoryFilter || post.categoryId === categoryFilter;
    const matchStatus = statusFilter === 'ALL' || post.status === statusFilter;
    const matchSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchStatus && matchSearch;
  });

  return (
    <AdminLayout title="Quản Lý Bài Viết CMS" subtitle="Soạn thảo, gán Danh Mục & Tags bài viết">
      <div className="space-y-6">
        {/* Action Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Tạp Chí & Tin Tức Kiến Trúc</h2>
            <p className="text-xs text-luxury-muted mt-0.5">
              Quản lý {posts.length} bài viết
            </p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Viết Bài Mới</span>
          </button>
        </div>

        {/* Filters & Search Bar */}
        <div className="bg-white p-4 border border-luxury-border shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto text-xs font-medium">
            <Filter className="w-4 h-4 text-luxury-muted shrink-0" />

            <div className="flex items-center gap-2">
              <span className="text-luxury-muted uppercase tracking-wider text-[11px]">Chuyên mục:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
              >
                <option value="ALL">Tất cả chuyên mục</option>
                {categoriesList.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-luxury-muted uppercase tracking-wider text-[11px]">Trạng thái:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="PUBLISHED">PUBLISHED (Đã xuất bản)</option>
                <option value="DRAFT">DRAFT (Bản nháp)</option>
              </select>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Tìm tiêu đề, tác giả..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
            />
            <Search className="w-3.5 h-3.5 text-luxury-muted absolute left-3 top-3" />
          </div>
        </div>

        {/* Posts Table */}
        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang nạp danh sách bài viết...</div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Không tìm thấy bài viết nào phù hợp.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Ảnh Đại Diện</th>
                  <th className="py-3.5 px-4">Tiêu Đề Bài Viết</th>
                  <th className="py-3.5 px-4">Chuyên Mục</th>
                  <th className="py-3.5 px-4">Liên Kết Tags</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-16 h-12 overflow-hidden border border-luxury-border bg-cream-100">
                        <img src={post.thumbnail} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-luxury-dark max-w-xs">
                      <div className="font-serif text-sm line-clamp-1">{post.title}</div>
                      <div className="text-[11px] font-mono text-luxury-muted font-normal mt-0.5 truncate">
                        /{post.slug}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 text-[10px] uppercase font-bold bg-cream-200 border border-luxury-border text-luxury-dark">
                        {post.category}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {post.tags && post.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {post.tags.map((t, idx) => (
                            <span key={idx} className="px-2 py-0.5 text-[10px] bg-luxury-wood/10 text-luxury-wood font-medium rounded border border-luxury-wood/20">
                              #{t}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-luxury-muted italic">Chưa gắn tag</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {post.status === 'PUBLISHED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-green-100 text-green-800 rounded">
                          <CheckCircle2 className="w-3 h-3" /> PUBLISHED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-yellow-100 text-yellow-800 rounded">
                          <Clock className="w-3 h-3" /> DRAFT
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(post)}
                        className="px-3 py-1.5 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold inline-flex items-center gap-1"
                      >
                        <Edit className="w-3 h-3" />
                        <span>Sửa</span>
                      </button>

                      <button
                        onClick={() => setDeletingPostId(post.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa bài viết"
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

      {/* Full CMS Post Creation & Editing Drawer Modal */}
      {showDrawer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end overflow-hidden">
          <div className="bg-white w-full max-w-4xl h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            {/* Modal Header */}
            <div className="p-6 border-b border-luxury-border flex items-center justify-between bg-luxury-dark text-white sticky top-0 z-20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-luxury-wood flex items-center justify-center font-serif text-lg text-luxury-wood">
                  ✍️
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold">
                    {editingPost ? 'Chỉnh Sửa Bài Viết' : 'Tạo Bài Viết Mới'}
                  </h3>
                  <p className="text-[11px] text-white/60">
                    Form gán Chuyên Mục & Tags
                  </p>
                </div>
              </div>

              <button onClick={() => setShowDrawer(false)} className="text-white/70 hover:text-white font-bold p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSavePost} className="p-6 md:p-8 space-y-6 flex-1">
              {/* Row 1: Title & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                    Tiêu Đề Bài Viết <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Xu Hướng Nội Thất Minimal Luxury 2026"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                    Đường Dẫn SEO Slug URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="xu-huong-noi-that-2026"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood bg-cream-50"
                  />
                </div>
              </div>

              {/* Row 2: Category Relationship Select & Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                    Gán Chuyên Mục (PostCategory)
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-3 border text-xs font-medium focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="">-- Chọn Chuyên Mục --</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                    Tác Giả Khởi Tạo
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                    Trạng Thái Xuất Bản
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="PUBLISHED">PUBLISHED (Công khai)</option>
                    <option value="DRAFT">DRAFT (Bản nháp)</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Multi-select Tags Relationship Box */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-luxury-dark flex items-center gap-1.5">
                  <TagIcon className="w-3.5 h-3.5 text-luxury-wood" />
                  <span>Gán Thẻ Tag Bài Viết (Mối quan hệ Nhiều - Nhiều PostTagMap)</span>
                </label>
                <div className="p-4 bg-cream-50 border border-luxury-border rounded flex flex-wrap gap-2">
                  {tagsList.length === 0 ? (
                    <span className="text-xs text-luxury-muted italic">Chưa có tag nào. Vui lòng tạo tag tại mục Quản Lý Tag Bài Viết.</span>
                  ) : (
                    tagsList.map((t) => {
                      const isSelected = selectedTagIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTagSelection(t.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-luxury-dark text-white border border-luxury-dark shadow-xs'
                              : 'bg-white text-luxury-dark border border-luxury-border hover:border-luxury-wood'
                          }`}
                        >
                          <span>#{t.name}</span>
                          {isSelected && <span className="text-[10px] font-bold text-luxury-wood">✓</span>}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Row 4: Dedicated Cloudinary Thumbnail Upload & Preview */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-luxury-dark flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-luxury-wood" />
                    <span>Ảnh Đại Diện Bài Viết (Thumbnail) <span className="text-red-500">*</span></span>
                  </span>
                  <span className="text-[11px] font-mono text-luxury-wood bg-luxury-wood/10 px-2 py-0.5 rounded border border-luxury-wood/20">
                    Cloudinary CDN
                  </span>
                </label>

                {thumbnail ? (
                  <div className="p-4 bg-cream-50 border border-luxury-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded shadow-xs">
                    <div className="flex items-center gap-4">
                      <div className="w-28 h-20 border border-luxury-border overflow-hidden bg-white shadow-xs rounded shrink-0 relative group">
                        <img src={thumbnail} alt="Thumbnail Preview" className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-luxury-dark flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <span>Đã chọn ảnh đại diện</span>
                        </p>
                        <p className="text-[11px] font-mono text-luxury-muted truncate max-w-md">
                          {thumbnail}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setThumbnail('')}
                        className="px-3.5 py-2 bg-white text-red-600 border border-red-200 text-xs font-semibold hover:bg-red-600 hover:text-white transition-colors flex items-center gap-1.5 rounded shadow-2xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Thay Ảnh Khác</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <CloudinaryImageUploader
                    onUploadSuccess={(urls) => {
                      if (urls.length > 0) setThumbnail(urls[0]);
                    }}
                    maxFiles={1}
                    label="Tải Ảnh Đại Diện Lên Cloudinary CDN"
                  />
                )}
              </div>

              {/* Row 5: Excerpt */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                  Tóm Tắt Ngắn Bài Viết (Excerpt / Meta Description)
                </label>
                <textarea
                  rows={2}
                  placeholder="Mô tả tóm tắt ngắn gọn bài viết từ 1-2 câu..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              {/* Row 6: WYSIWYG Rich Text Editor */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-luxury-dark flex items-center justify-between">
                  <span>Nội Dung Bài Viết Chi Tiết (WYSIWYG Visual Editor)</span>
                  <span className="text-[11px] text-luxury-wood font-normal">Soạn thảo trực quan - Tự động định dạng HTML</span>
                </label>

                <RichTextEditor
                  value={content}
                  onChange={(val) => setContent(val)}
                  placeholder="Gõ nội dung bài viết trực tiếp tại đây..."
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-6 border-t border-luxury-border flex items-center justify-end gap-3 sticky bottom-0 bg-white p-4 -mx-6 -mb-6 shadow-lg">
                <button
                  type="button"
                  onClick={() => setShowDrawer(false)}
                  className="px-6 py-3 border text-xs uppercase tracking-wider font-semibold hover:bg-cream-100"
                >
                  Hủy Thao Tác
                </button>

                <button
                  type="submit"
                  className="px-8 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                >
                  {editingPost ? 'Lưu Cập Nhật Bài Viết' : 'Xuất Bản Bài Viết Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modern Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deletingPostId}
        title="Xác Nhận Xóa Bài Viết"
        message="Bạn có chắc chắn muốn xóa vĩnh viễn bài viết này khỏi hệ thống? Thao tác này không thể hoàn tác."
        confirmText="Xác Nhận Xóa"
        cancelText="Hủy Thao Tác"
        isDanger={true}
        onConfirm={confirmDeletePost}
        onCancel={() => setDeletingPostId(null)}
      />
    </AdminLayout>
  );
}
