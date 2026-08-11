'use client';

import { useState, useEffect, useMemo } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import {
  ArrowUpRight,
  MapPin,
  Maximize2,
  Layers,
  Sparkles,
  Award,
  Search,
  Building2,
  Compass,
  Calendar,
  Bed,
  CheckCircle2,
  PhoneCall,
  Calculator,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import Interactive3DViewer from '@/components/ui/Interactive3DViewer';

interface ProjectPublicItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  style: string;
  area: string;
  bedrooms?: string;
  year?: string;
  location: string;
  image: string;
  featured?: boolean;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectPublicItem[]>([]);
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Tất Cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [show3DViewer, setShow3DViewer] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Public Projects (Ordered by newest createdAt in DB)
      const resProjects = await fetch(`${API_BASE_URL}/public/projects`);
      const dataProjects = await resProjects.json();

      if (dataProjects.success && Array.isArray(dataProjects.data) && dataProjects.data.length > 0) {
        const mappedProjects: ProjectPublicItem[] = dataProjects.data.map((p: any) => ({
          id: p.id || p.slug,
          slug: p.slug,
          title: p.title || p.name,
          category: p.category || 'Biệt Thự',
          style: p.style || 'Modern Classic',
          area: p.area || '350m²',
          bedrooms: p.bedrooms || '4 Phòng ngủ',
          year: p.year || '2026',
          location: p.location || 'Hà Nội',
          image:
            p.coverImage ||
            p.shortDescription ||
            'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop',
        }));
        setProjects(mappedProjects);
      } else {
        setProjects([]);
      }

      // 2. Fetch Filters from Database
      const resFilters = await fetch(`${API_BASE_URL}/public/projects/filters`);
      const dataFilters = await resFilters.json();
      if (dataFilters.success && dataFilters.data && Array.isArray(dataFilters.data.categories)) {
        setDbCategories(dataFilters.data.categories);
      }
    } catch (err) {
      console.error('Lỗi kết nối cơ sở dữ liệu:', err);
    } finally {
      setLoading(false);
    }
  };

  // Dynamic Categories extracted strictly from database & active projects
  const categoryTabs = useMemo(() => {
    const set = new Set<string>();
    set.add('Tất Cả');
    dbCategories.forEach((cat) => set.add(cat));
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects, dbCategories]);

  // Newest Added Project (Top Spotlight Hero) from DB
  const latestProject = projects.length > 0 ? projects[0] : null;

  // Remaining Projects for Bento Grid Showcase
  const bentoProjects = useMemo(() => {
    const list = selectedCategory === 'Tất Cả' ? projects : projects.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());
    return list.filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.style.toLowerCase().includes(q)
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  // Real Database Metrics Calculation
  const statsMetrics = useMemo(() => {
    const totalCount = projects.length;
    const uniqueCats = categoryTabs.length > 1 ? categoryTabs.length - 1 : 1;
    let totalSqMers = 0;
    projects.forEach((p) => {
      const parsed = parseInt(p.area.replace(/\D/g, ''), 10);
      if (!isNaN(parsed)) totalSqMers += parsed;
    });

    return {
      totalCount: totalCount > 0 ? totalCount : 0,
      uniqueCats,
      totalArea: totalSqMers > 0 ? totalSqMers.toLocaleString('vi-VN') : '1.500+',
    };
  }, [projects, categoryTabs]);

  return (
    <div className="min-h-screen bg-[#F9F8F5] font-sans text-luxury-dark selection:bg-luxury-wood selection:text-white">
      <Header />

      <main className="pt-32 pb-24">
        {/* MASTHEAD BANNER */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-12 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Bộ Sưu Tập Tuyệt Tác Thực Tế</span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-semibold text-luxury-dark leading-tight">
            Kiến Trúc & Nội Thất Độc Bản
          </h1>
          <p className="text-luxury-muted text-sm md:text-base max-w-2xl mx-auto font-light leading-relaxed">
            Mỗi công trình là một câu chuyện phong cách sống thượng lưu được chế tác tinh xảo từ gỗ óc chó tự nhiên Bắc Mỹ và đá khối cao cấp.
          </p>

          {/* Toggle Interactive 3D Viewer */}
          <div className="pt-3">
            <button
              onClick={() => setShow3DViewer(!show3DViewer)}
              className="px-6 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-all inline-flex items-center gap-2 shadow-lg"
            >
              <Layers className="w-4 h-4 text-luxury-wood" />
              <span>{show3DViewer ? 'Ẩn Mô Phỏng WebGL 3D' : 'Trải Nghiệm 3D Canvas Tương Tác 360°'}</span>
            </button>
          </div>
        </section>

        {/* 3D INTERACTIVE CANVAS VIEW (CONDITIONAL) */}
        {show3DViewer && (
          <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16">
            <Interactive3DViewer
              title="Không Gian 3D Villa Ecopark Studio"
              subtitle="Trình mô phỏng WebGL 3D trực quan cho phép xoay 360 độ góc nhìn vật liệu gỗ óc chó"
            />
          </section>
        )}

        {/* TOP SPOTLIGHT HERO BANNER - NEWEST PROJECT FROM DATABASE */}
        {latestProject && !loading && (
          <section className="max-w-7xl mx-auto px-6 md:px-12 mb-20">
            <div className="bg-white border border-luxury-border shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 group">
              {/* Widescreen Photography */}
              <div className="lg:col-span-7 relative min-h-[380px] md:min-h-[460px] bg-luxury-dark overflow-hidden">
                <img
                  src={latestProject.image}
                  alt={latestProject.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.93]"
                />
                <span className="absolute top-5 left-5 z-10 px-3.5 py-1.5 bg-luxury-wood text-white text-[11px] uppercase font-bold tracking-widest shadow-lg flex items-center gap-2">
                  <Award className="w-4 h-4" /> DỰ ÁN MỚI THÊM • NEWEST PROJECT
                </span>

                <div className="absolute bottom-4 left-4 right-4 z-10 hidden sm:flex items-center gap-4 bg-luxury-dark/90 backdrop-blur-md p-3.5 border border-white/10 text-white text-xs">
                  <div className="flex items-center gap-1.5 pr-4 border-r border-white/20">
                    <MapPin className="w-3.5 h-3.5 text-luxury-wood" />
                    <span>{latestProject.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 pr-4 border-r border-white/20">
                    <Maximize2 className="w-3.5 h-3.5 text-luxury-wood" />
                    <span className="font-mono">{latestProject.area}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-luxury-wood" />
                    <span>{latestProject.bedrooms}</span>
                  </div>
                </div>
              </div>

              {/* Detailed Content */}
              <div className="lg:col-span-5 p-8 md:p-12 flex flex-col justify-between bg-white relative">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase font-semibold border border-luxury-wood/20">
                      {latestProject.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-luxury-dark bg-cream-200 px-3 py-1 border border-luxury-border">
                      {latestProject.style}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl md:text-4xl font-semibold leading-tight text-luxury-dark">
                    {latestProject.title}
                  </h2>

                  <p className="text-xs md:text-sm text-luxury-muted leading-relaxed font-light">
                    Tuyệt tác công trình mới nhất vừa được Trần Hiển Interior Design hoàn thiện bàn giao thực tế tại {latestProject.location}.
                  </p>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-luxury-border/60 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase text-luxury-muted font-mono block">Vị Trí Công Trình</span>
                      <span className="font-semibold text-luxury-dark flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-luxury-wood" /> {latestProject.location}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase text-luxury-muted font-mono block">Diện Tích Thi Công</span>
                      <span className="font-semibold text-luxury-dark font-mono flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-luxury-wood" /> {latestProject.area}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-8 mt-8 border-t border-luxury-border flex items-center justify-between gap-4">
                  <Link
                    href={`/du-an/${latestProject.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                  >
                    <span>Khám Phá Công Trình</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/lien-he"
                    className="px-4 py-3.5 border border-luxury-dark text-xs uppercase tracking-wider font-semibold hover:bg-luxury-dark hover:text-white transition-colors"
                  >
                    Tư Vấn Thiết Kế
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* REAL DATABASE STATS METRICS BAR */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16">
          <div className="bg-cream-200/60 border border-luxury-border p-6 md:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center shadow-xs">
            <div className="space-y-1">
              <span className="font-serif text-3xl md:text-4xl font-bold text-luxury-dark">{statsMetrics.totalCount}</span>
              <p className="text-[11px] uppercase tracking-widest text-luxury-muted font-mono">Công Trình Đã Đăng Tải DB</p>
            </div>
            <div className="space-y-1 border-y sm:border-y-0 sm:border-x border-luxury-border/60 py-4 sm:py-0">
              <span className="font-serif text-3xl md:text-4xl font-bold text-luxury-wood">{statsMetrics.uniqueCats}</span>
              <p className="text-[11px] uppercase tracking-widest text-luxury-muted font-mono">Hạng Mục Loại Hình Sản Phẩm</p>
            </div>
            <div className="space-y-1">
              <span className="font-serif text-3xl md:text-4xl font-bold text-luxury-dark">{statsMetrics.totalArea} m²</span>
              <p className="text-[11px] uppercase tracking-widest text-luxury-muted font-mono">Tổng Diện Tích Đã Chế Tác</p>
            </div>
          </div>
        </section>

        {/* FILTER & LIVE SEARCH BAR */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-12 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white border border-luxury-border p-4 shadow-sm">
            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {categoryTabs.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold transition-all duration-300 ${
                    selectedCategory === cat
                      ? 'bg-luxury-dark text-white shadow-sm border border-luxury-dark'
                      : 'bg-white text-luxury-dark border border-luxury-border hover:border-luxury-wood hover:text-luxury-wood'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Live Search Input */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Tìm tên dự án, vị trí..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-cream-50 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood text-luxury-dark placeholder:text-luxury-muted font-light"
              />
              <Search className="w-3.5 h-3.5 text-luxury-muted absolute left-3 top-3" />
            </div>
          </div>
        </section>

        {/* BENTO PORTFOLIO GRID SHOWCASE */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-28">
          {loading ? (
            <div className="py-24 text-center text-xs text-luxury-muted">Đang tải danh sách dự án từ cơ sở dữ liệu...</div>
          ) : bentoProjects.length === 0 ? (
            <div className="py-20 text-center bg-white border border-luxury-border p-12 space-y-3">
              <Building2 className="w-8 h-8 text-luxury-muted mx-auto" />
              <p className="text-sm font-serif text-luxury-dark">Không tìm thấy dự án phù hợp với bộ lọc hiện tại.</p>
              <button
                onClick={() => {
                  setSelectedCategory('Tất Cả');
                  setSearchQuery('');
                }}
                className="text-xs text-luxury-wood font-semibold uppercase tracking-wider underline hover:text-luxury-dark"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {bentoProjects.map((project, idx) => {
                const isBentoLarge = idx === 0 && bentoProjects.length > 2;
                return (
                  <Link
                    key={project.id}
                    href={`/du-an/${project.slug}`}
                    className={`group bg-white border border-luxury-border p-5 shadow-xs hover:shadow-2xl transition-all duration-500 flex flex-col justify-between ${
                      isBentoLarge ? 'lg:col-span-2' : 'lg:col-span-1'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Photography Container */}
                      <div
                        className={`overflow-hidden border border-luxury-border/80 relative bg-luxury-dark ${
                          isBentoLarge ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out brightness-[0.96]"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-luxury-dark/90 text-white text-[10px] uppercase tracking-widest font-semibold backdrop-blur-md border border-white/20">
                          {project.category}
                        </span>
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-white/90 text-luxury-dark text-[10px] uppercase font-semibold tracking-wider backdrop-blur-md border border-luxury-border">
                          {project.style}
                        </span>
                      </div>

                      {/* Metadata Details Bar */}
                      <div className="flex items-center justify-between text-[11px] text-luxury-muted border-b border-luxury-border/40 pb-2.5">
                        <span className="flex items-center gap-1 font-light">
                          <MapPin className="w-3.5 h-3.5 text-luxury-wood shrink-0" /> {project.location}
                        </span>
                        <span className="flex items-center gap-1 font-mono font-semibold text-luxury-dark">
                          <Maximize2 className="w-3.5 h-3.5 text-luxury-wood shrink-0" /> {project.area}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors leading-snug">
                        {project.title}
                      </h3>
                    </div>

                    <div className="pt-4 mt-4 border-t border-luxury-border/40 flex justify-between items-center text-xs font-semibold text-luxury-dark group-hover:text-luxury-wood">
                      <span className="uppercase tracking-widest text-[11px]">Xem Chi Tiết Công Trình</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* BOTTOM CONSULTATION CALL TO ACTION */}
        <section className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-luxury-dark text-white p-10 md:p-16 border border-luxury-wood/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            <div className="space-y-3 z-10 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-luxury-wood font-semibold">
                Đăng Ký Tư Vấn Công Trình
              </span>
              <h3 className="font-serif text-3xl md:text-4xl font-semibold">
                Bạn Muốn Sở Hữu Không Gian Sống Độc Bản?
              </h3>
              <p className="text-xs md:text-sm text-cream-200/80 font-light leading-relaxed">
                Đội ngũ Kiến trúc sư Trần Hiển Interior Design sẵn sàng khảo sát đo đạc hiện trạng 2D & tư vấn ý tưởng thiết kế bám sát ngân sách của bạn.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 z-10 shrink-0">
              <Link
                href="/lien-he"
                className="px-8 py-4 bg-luxury-wood text-white text-xs uppercase tracking-widest font-bold hover:bg-white hover:text-luxury-dark transition-all shadow-xl flex items-center gap-2 whitespace-nowrap"
              >
                <Calculator className="w-4 h-4" />
                <span>Đặt Lịch Tư Vấn Ngay</span>
              </Link>
              <a
                href="tel:0988888888"
                className="px-6 py-4 border border-white/30 text-white text-xs uppercase tracking-widest font-semibold hover:border-luxury-wood hover:text-luxury-wood transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 text-luxury-wood" />
                <span>0988.888.888</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
