'use client';

import { useState, useEffect, use } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import {
  ArrowLeft,
  Sparkles,
  MapPin,
  Maximize2,
  Layers,
  Calendar,
  CheckCircle2,
  BookOpen,
  AlertCircle,
  Clock,
  ChevronRight,
  PhoneCall,
  Share2,
  Compass,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import Interactive3DViewer from '@/components/ui/Interactive3DViewer';

interface ProjectDetailData {
  id: string;
  slug: string;
  title: string;
  category: string;
  style: string;
  area: string;
  location: string;
  year: string;
  description?: string;
  content?: string;
  mainImage: string;
  beforeImage?: string;
  afterImage?: string;
  gallery?: string[];
  materials?: string[];
}

interface RecentPostItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  thumbnail: string;
  summary?: string;
  createdAt?: string;
}

interface RelatedProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  style: string;
  mainImage: string;
  location: string;
}

export default function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const [project, setProject] = useState<ProjectDetailData | null>(null);
  const [recentPosts, setRecentPosts] = useState<RecentPostItem[]>([]);
  const [relatedProjects, setRelatedProjects] = useState<RelatedProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    fetchProjectDetail();
    fetchRecentPosts();
    fetchRelatedProjects();
  }, [resolvedParams.slug]);

  const fetchProjectDetail = async () => {
    setLoading(true);
    setNotFoundError(false);
    try {
      const rawSlug = resolvedParams.slug;
      const res = await fetch(`${API_BASE_URL}/public/projects/${encodeURIComponent(rawSlug)}`);
      const data = await res.json();
      if (data.success && data.data) {
        const p = data.data;
        const actualCover =
          p.coverImage || p.imageUrl || 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop';
        setProject({
          id: p.id || p.slug,
          slug: p.slug,
          title: p.title,
          category: p.category || 'Biệt Thự',
          style: p.style || 'Modern Classic',
          area: p.area || '---',
          location: p.location || '---',
          year: p.year || '2026',
          description: p.description || '',
          content: p.content || '',
          mainImage: actualCover,
          beforeImage: p.beforeImage || actualCover,
          afterImage: actualCover,
          gallery: p.gallery && p.gallery.length > 0 ? p.gallery : [actualCover],
          materials: p.materials || [
            'Gỗ Óc Chó Tự Nhiên Bắc Mỹ',
            'Đá Marble Calacatta Italia',
            'Kính Cường Lực Khổ Lớn Low-E',
            'Hệ Thống Đèn Chiếu Sáng Thông Minh Lutron',
          ],
        });
      } else {
        setNotFoundError(true);
      }
    } catch (_err) {
      setNotFoundError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentPosts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/posts`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setRecentPosts(data.data.slice(0, 4));
      }
    } catch (_err) {
      // Fallback sample posts if backend offline
      setRecentPosts([
        {
          id: '1',
          slug: 'xu-huong-noi-that-minimal-luxury-2026',
          title: 'Xu Hướng Nội Thất Minimal Luxury Cho Biệt Thự 2026',
          category: 'Xu Hướng Thiết Kế',
          thumbnail: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop',
          summary: 'Khám phá sự kết hợp hoàn hảo giữa tối giản tinh tế và vật liệu chế tác cao cấp.',
          createdAt: '10 Tháng 8, 2026',
        },
        {
          id: '2',
          slug: 'bi-quyet-chon-da-marble-cho-penthouse',
          title: 'Nghệ Thuật Lựa Chọn Đá Marble Tự Nhiên Cho Penthouse',
          category: 'Vật Liệu Cao Cấp',
          thumbnail: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=600&auto=format&fit=crop',
          summary: 'Kinh nghiệm chọn vân đá Calacatta và Carrara đẳng cấp từ các chuyên gia kiến trúc.',
          createdAt: '08 Tháng 8, 2026',
        },
        {
          id: '3',
          slug: 'giai-phap-chieu-sang-khong-gian-song',
          title: 'Giải Pháp Chiếu Sáng Kịch Bản Cho Không Gian Sống Thượng Lưu',
          category: 'Kỹ Thuật Thi Công',
          thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=600&auto=format&fit=crop',
          summary: 'Bố trí ánh sáng tầng bậc tôn lên vẻ đẹp nguyên bản của từng chi tiết kiến trúc.',
          createdAt: '05 Tháng 8, 2026',
        },
      ]);
    }
  };

  const fetchRelatedProjects = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/projects`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const filtered = data.data
          .filter((p: any) => p.slug !== resolvedParams.slug)
          .slice(0, 3)
          .map((p: any) => ({
            id: p.id || p.slug,
            slug: p.slug,
            title: p.title,
            category: p.category || 'Biệt Thự',
            style: p.style || 'Luxury',
            mainImage: p.coverImage || p.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop',
            location: p.location || 'Hà Nội',
          }));
        setRelatedProjects(filtered);
      }
    } catch (_err) {
      setRelatedProjects([]);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 font-sans text-luxury-dark selection:bg-luxury-wood selection:text-white">
      <Header />

      <main className="pt-28 pb-24">
        {/* Navigation Breadcrumb Bar */}
        <div className="bg-white border-b border-luxury-border/60 py-4 mb-8">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
            <Link
              href="/du-an"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-luxury-dark hover:text-luxury-wood transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Bộ Sưu Tập Dự Án Thực tế</span>
            </Link>

            <div className="hidden sm:flex items-center gap-2 text-xs text-luxury-muted">
              <span>Trang Chủ</span>
              <ChevronRight className="w-3 h-3 text-luxury-border" />
              <span>Dự Án</span>
              <ChevronRight className="w-3 h-3 text-luxury-border" />
              <span className="text-luxury-dark font-medium truncate max-w-xs">{project?.title || 'Chi Tiết'}</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-32 text-center space-y-4">
            <div className="w-12 h-12 border-2 border-luxury-wood border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div className="text-luxury-wood font-serif text-lg animate-pulse">Đang nạp tuyệt tác kiến trúc...</div>
          </div>
        ) : notFoundError || !project ? (
          <section className="max-w-3xl mx-auto px-6 text-center py-20 bg-white border border-luxury-border shadow-sm my-12 space-y-6">
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-luxury-dark">Dự Án Không Tồn Tại</h2>
            <p className="text-xs text-luxury-muted max-w-md mx-auto leading-relaxed">
              Dự án bạn đang tìm kiếm không tồn tại hoặc đã được cập nhật đường dẫn. Vui lòng quay lại danh sách bộ sưu tập công trình.
            </p>
            <Link
              href="/du-an"
              className="inline-block px-8 py-3.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
            >
              Quay Lại Danh Sách Dự Án
            </Link>
          </section>
        ) : (
          <>
            {/* Cinematic Full-Width Editorial Hero Banner */}
            <section className="max-w-7xl mx-auto px-6 md:px-12 mb-12">
              <div className="relative rounded-lg overflow-hidden border border-luxury-border shadow-lg bg-luxury-dark group">
                <div className="aspect-[21/9] min-h-[360px] md:min-h-[460px] w-full relative">
                  <img
                    src={project.mainImage}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-luxury-dark/95 via-luxury-dark/50 to-black/20"></div>

                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-3.5 py-1 bg-luxury-wood text-white text-[10px] uppercase tracking-widest font-bold rounded-xs shadow-sm">
                        {project.category}
                      </span>
                      <span className="px-3.5 py-1 bg-white/20 backdrop-blur-md text-white text-[10px] uppercase tracking-widest font-semibold rounded-xs border border-white/30">
                        {project.style}
                      </span>
                    </div>

                    <h1 className="font-serif text-2xl md:text-4xl lg:text-5xl font-semibold text-white leading-tight max-w-4xl">
                      {project.title}
                    </h1>

                    {project.description && (
                      <p className="text-xs md:text-sm text-white/80 max-w-3xl leading-relaxed line-clamp-2 font-light">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Architectural Specs Index Card */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 p-6 bg-white border border-luxury-border shadow-xs rounded-sm">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-luxury-muted block">Vị Trí Công Trình</span>
                  <p className="text-xs font-semibold text-luxury-dark flex items-center gap-1.5 font-serif">
                    <MapPin className="w-3.5 h-3.5 text-luxury-wood shrink-0" />
                    <span>{project.location}</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-luxury-muted block">Diện Tích Quy Hoạch</span>
                  <p className="text-xs font-semibold text-luxury-dark flex items-center gap-1.5 font-serif">
                    <Maximize2 className="w-3.5 h-3.5 text-luxury-wood shrink-0" />
                    <span>{project.area}</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-luxury-muted block">Năm Hoàn Thành</span>
                  <p className="text-xs font-semibold text-luxury-dark flex items-center gap-1.5 font-serif">
                    <Calendar className="w-3.5 h-3.5 text-luxury-wood shrink-0" />
                    <span>{project.year}</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-luxury-muted block">Phong Cách Chủ Đạo</span>
                  <p className="text-xs font-semibold text-luxury-dark flex items-center gap-1.5 font-serif">
                    <Sparkles className="w-3.5 h-3.5 text-luxury-wood shrink-0" />
                    <span>{project.style}</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Asymmetric 2-Column Main Section (8:4 Grid Layout) */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* LEFT COLUMN (8 COLS) - Detailed Case Study Content & Gallery */}
              <div className="lg:col-span-8 space-y-12">
                {/* 1. Article Case Study Storytelling */}
                {project.content ? (
                  <section className="bg-white p-6 md:p-10 border border-luxury-border shadow-xs space-y-6 rounded-sm">
                    <div className="flex items-center justify-between pb-4 border-b border-luxury-border/60">
                      <div className="flex items-center gap-2 text-luxury-wood text-[11px] uppercase font-bold tracking-widest">
                        <BookOpen className="w-4 h-4" />
                        <span>Thuyết Minh Ý Tưởng & Case Study Kiến Trúc</span>
                      </div>
                      <span className="text-[10px] font-mono text-luxury-muted">TRẦN HIỂN STUDIO</span>
                    </div>

                    <div
                      className="article-prose-luxury text-xs md:text-sm leading-relaxed text-luxury-dark space-y-4"
                      dangerouslySetInnerHTML={{ __html: project.content }}
                    />
                  </section>
                ) : null}

                {/* 2. Interactive 2D vs 3D Comparison Slider */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-luxury-border/60">
                    <h2 className="font-serif text-xl text-luxury-dark font-semibold flex items-center gap-2">
                      <Layers className="w-5 h-5 text-luxury-wood" />
                      <span>So Sánh Tương Tác: Bản Vẽ 2D vs Phối Cảnh 3D</span>
                    </h2>
                    <span className="text-[11px] text-luxury-muted font-mono hidden sm:inline">Kéo trượt để khám phá</span>
                  </div>

                  <BeforeAfterSlider
                    beforeImage={project.beforeImage || project.mainImage}
                    afterImage={project.afterImage || project.mainImage}
                    beforeLabel="Bản Vẽ Kỹ Thuật 2D"
                    afterLabel="Phối Cảnh 3D Đã Thi Công"
                  />
                </section>

                {/* 3. Realtime 3D Canvas Spatial Inspection */}
                <section>
                  <Interactive3DViewer
                    title={`Trải Nghiệm 3D Canvas: ${project.title}`}
                    subtitle="Mô phỏng góc nhìn 360 độ vật liệu nội thất chế tác"
                  />
                </section>

                {/* 4. Editorial Bento Gallery Grid */}
                {project.gallery && project.gallery.length > 0 && (
                  <section className="space-y-6">
                    <div className="flex items-center justify-between pb-2 border-b border-luxury-border/60">
                      <h2 className="font-serif text-xl text-luxury-dark font-semibold">
                        Bộ Sưu Tập Góc Chụp Không Gian Chi Tiết
                      </h2>
                      <span className="text-xs text-luxury-wood font-medium font-serif">
                        {project.gallery.length} Hình ảnh HD Studio
                      </span>
                    </div>

                    {/* Dynamic Bento Layout */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {project.gallery.map((imgUrl, idx) => (
                        <div
                          key={idx}
                          className={`overflow-hidden border border-luxury-border shadow-xs bg-luxury-dark rounded-xs group relative ${
                            idx === 0 ? 'md:col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${project.title} - Góc chụp ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <span className="text-white text-xs font-serif font-medium flex items-center gap-1.5">
                              <Eye className="w-4 h-4 text-luxury-wood" />
                              <span>Góc nhìn không gian #{idx + 1}</span>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 5. Craftsmanship & Materials List */}
                {project.materials && project.materials.length > 0 && (
                  <section className="bg-white p-8 border border-luxury-border shadow-xs rounded-sm space-y-4">
                    <h3 className="font-serif text-lg font-semibold text-luxury-dark pb-2 border-b border-luxury-border/60">
                      Vật Liệu & Thiết Bị Chế Tác Độc Bản
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      {project.materials.map((mat, i) => (
                        <div key={i} className="flex items-center gap-2.5 text-xs text-luxury-dark font-medium">
                          <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0" />
                          <span>{mat}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* RIGHT COLUMN (4 COLS) - Sticky Sidebar with Recent Posts & Related Projects */}
              <div className="lg:col-span-4 space-y-8">
                <div className="sticky top-28 space-y-8">
                  {/* SIDEBAR BLOCK 1: GỢI Ý BÀI VIẾT GẦN ĐÂY (Recent Posts Widget) */}
                  <div className="bg-white p-6 border border-luxury-border shadow-xs rounded-sm space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-luxury-border/60">
                      <h3 className="font-serif text-base font-semibold text-luxury-dark flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-luxury-wood" />
                        <span>Bài Viết & Kinh Nghiệm Mới</span>
                      </h3>
                      <Link
                        href="/bai-viet"
                        className="text-[11px] uppercase tracking-wider font-semibold text-luxury-wood hover:underline"
                      >
                        Xem tất cả
                      </Link>
                    </div>

                    <div className="space-y-4">
                      {recentPosts.length === 0 ? (
                        <p className="text-xs text-luxury-muted italic">Đang cập nhật bài viết mới...</p>
                      ) : (
                        recentPosts.map((post) => (
                          <Link
                            key={post.id}
                            href={`/bai-viet/${post.slug}`}
                            className="group flex items-start gap-3 pb-3 border-b border-luxury-border/40 last:border-0 last:pb-0"
                          >
                            <div className="w-20 h-16 shrink-0 overflow-hidden border border-luxury-border rounded-xs bg-luxury-dark relative">
                              <img
                                src={post.thumbnail}
                                alt={post.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            </div>
                            <div className="space-y-1 overflow-hidden">
                              <span className="inline-block px-1.5 py-0.5 bg-luxury-wood/10 text-luxury-wood text-[9px] uppercase font-bold tracking-wider rounded">
                                {post.category}
                              </span>
                              <h4 className="font-serif text-xs font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors line-clamp-2 leading-snug">
                                {post.title}
                              </h4>
                              {post.createdAt && (
                                <p className="text-[10px] text-luxury-muted flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-luxury-muted" />
                                  <span>{post.createdAt}</span>
                                </p>
                              )}
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>

                  {/* SIDEBAR BLOCK 2: DỰ ÁN CÙNG PHONG CÁCH (Related Projects Widget) */}
                  {relatedProjects.length > 0 && (
                    <div className="bg-white p-6 border border-luxury-border shadow-xs rounded-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-luxury-border/60">
                        <h3 className="font-serif text-base font-semibold text-luxury-dark flex items-center gap-2">
                          <Compass className="w-4 h-4 text-luxury-wood" />
                          <span>Dự Án Nổi Bật Khác</span>
                        </h3>
                      </div>

                      <div className="space-y-4">
                        {relatedProjects.map((rp) => (
                          <Link
                            key={rp.id}
                            href={`/du-an/${rp.slug}`}
                            className="group block overflow-hidden border border-luxury-border rounded-xs shadow-2xs hover:shadow-md transition-all duration-300 bg-white"
                          >
                            <div className="aspect-[16/9] overflow-hidden relative">
                              <img
                                src={rp.mainImage}
                                alt={rp.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[9px] uppercase tracking-wider font-semibold rounded">
                                {rp.category}
                              </div>
                            </div>
                            <div className="p-3.5 space-y-1">
                              <h4 className="font-serif text-xs font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors truncate">
                                {rp.title}
                              </h4>
                              <p className="text-[11px] text-luxury-muted flex items-center justify-between">
                                <span>{rp.location}</span>
                                <span className="font-mono text-luxury-wood text-[10px] font-bold">Xem chi tiết →</span>
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SIDEBAR BLOCK 3: VIP CONSULTATION CTA BOX */}
                  <div className="bg-luxury-dark text-white p-6 border border-luxury-wood/40 shadow-lg rounded-sm space-y-4 relative overflow-hidden">
                    <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-luxury-wood/10 rounded-full blur-xl pointer-events-none"></div>

                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-luxury-wood bg-luxury-wood/20 px-2 py-0.5 rounded border border-luxury-wood/30">
                        Tư Vấn Độc Bản VIP
                      </span>
                      <h4 className="font-serif text-lg font-semibold leading-tight">
                        Bạn Muốn Sở Hữu Không Gian Đẳng Cấp Như Thế Này?
                      </h4>
                      <p className="text-xs text-white/70 leading-relaxed font-light">
                        Liên hệ trực tiếp KTS Trưởng Trần Hiển để nhận phương án thiết kế độc bản phù hợp từng mét vuông không gian.
                      </p>
                    </div>

                    <div className="pt-2 space-y-2">
                      <a
                        href="tel:0988888888"
                        className="w-full py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 hover:bg-white hover:text-luxury-dark transition-all duration-300 rounded-xs shadow-md"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>Hotline: 0988.888.888</span>
                      </a>
                      <p className="text-[10px] text-center text-white/50">Tư vấn miễn phí • Bảo mật thông tin gia chủ</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
