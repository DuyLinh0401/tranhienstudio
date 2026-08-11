'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, Compass, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { API_BASE_URL } from '@/lib/api';

interface HeroProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  style: string;
  area: string;
  coverImage: string;
}

const DEFAULT_HERO_PROJECTS: HeroProjectItem[] = [
  {
    id: '1',
    title: 'Vinhomes Metropolis Penthouse',
    slug: 'vinhomes-metropolis-penthouse',
    category: 'Penthouse',
    style: 'Minimal Luxury',
    area: '380m²',
    coverImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: '2',
    title: 'Biệt Thự Đơn Lập Ecopark Grand',
    slug: 'biet-thu-don-lap-ecopark-grand',
    category: 'Biệt Thự',
    style: 'Modern Classic',
    area: '520m²',
    coverImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: '3',
    title: 'Sky Villa Penthouse Serenity',
    slug: 'sky-villa-penthouse-serenity',
    category: 'Penthouse',
    style: 'Wabi Sabi Luxury',
    area: '340m²',
    coverImage: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1200&auto=format&fit=crop',
  },
];

export default function HeroSection() {
  const [projects, setProjects] = useState<HeroProjectItem[]>(DEFAULT_HERO_PROJECTS);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchHeroProjects();
  }, []);

  const fetchHeroProjects = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/projects`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const mapped = data.data.map((p: any) => ({
          id: p.id || p.slug,
          title: p.title,
          slug: p.slug,
          category: p.category || 'Biệt Thự',
          style: p.style || 'Luxury',
          area: p.area || '---',
          coverImage:
            p.coverImage || p.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
        }));
        setProjects(mapped);
      }
    } catch (_err) {
      // Keep sample fallback
    }
  };

  useEffect(() => {
    if (projects.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % projects.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [projects]);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? projects.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % projects.length);
  };

  const currentProject = projects[currentIndex] || DEFAULT_HERO_PROJECTS[0];

  return (
    <section className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden bg-cream-100">
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#1C1C1A_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
        {/* Left Column: Headlines & Editorial Intro */}
        <div className="lg:col-span-7 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-3 px-4 py-1.5 border border-luxury-wood/30 bg-white/60 backdrop-blur-sm rounded-full text-xs uppercase tracking-[0.2em] font-medium text-luxury-wood"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Architecture & Interior Portfolio</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-serif text-5xl md:text-7xl lg:text-8xl font-normal leading-[1.05] text-luxury-dark tracking-tight"
          >
            Tạo Tác <br />
            <span className="italic font-light text-luxury-wood">Không Gian</span> Sang Trọng
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-base md:text-lg text-luxury-muted font-light max-w-xl leading-relaxed"
          >
            Chúng tôi hiện thực hóa phong cách sống thượng lưu thông qua ngôn ngữ kiến trúc tối giản, chất liệu xa xỉ nguyên bản và tư duy quy hoạch không gian tỉ mỉ.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap items-center gap-6 pt-4"
          >
            <Link
              href="#du-an"
              className="inline-flex items-center gap-3 px-8 py-4 bg-luxury-dark text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-luxury-wood transition-colors duration-300 shadow-lg"
            >
              <span>Xem Bộ Sưu Tập</span>
              <ArrowDownRight className="w-4 h-4" />
            </Link>

            <Link
              href="#tu-van"
              className="inline-flex items-center gap-2 px-8 py-4 border border-luxury-dark/40 text-luxury-dark text-xs uppercase tracking-[0.2em] font-semibold hover:border-luxury-wood hover:text-luxury-wood transition-colors"
            >
              <span>Nhận Tư Vấn</span>
            </Link>
          </motion.div>

          {/* Quick Metrics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="grid grid-cols-3 gap-6 pt-8 border-t border-luxury-border/60 max-w-lg"
          >
            <div>
              <span className="font-serif text-3xl md:text-4xl text-luxury-dark font-semibold">120+</span>
              <p className="text-[11px] uppercase tracking-wider text-luxury-muted mt-1">Dự án hoàn thành</p>
            </div>
            <div>
              <span className="font-serif text-3xl md:text-4xl text-luxury-dark font-semibold">15+</span>
              <p className="text-[11px] uppercase tracking-wider text-luxury-muted mt-1">Năm kinh nghiệm</p>
            </div>
            <div>
              <span className="font-serif text-3xl md:text-4xl text-luxury-dark font-semibold">98%</span>
              <p className="text-[11px] uppercase tracking-wider text-luxury-muted mt-1">Hài lòng tuyệt đối</p>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Dynamic Hero Visual Feature Showcase (Auto-Rotating Completed Projects) */}
        <div className="lg:col-span-5 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative z-10 aspect-[3/4] overflow-hidden border border-luxury-border shadow-2xl group bg-luxury-dark"
          >
            <Link href={`/du-an/${currentProject.slug}`} className="block w-full h-full relative">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentProject.id + '-' + currentIndex}
                  src={currentProject.coverImage}
                  alt={currentProject.title}
                  initial={{ opacity: 0.2, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2, scale: 0.98 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
                />
              </AnimatePresence>

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Featured Project Header Tag & Pagination Counter */}
              <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-wood bg-white/95 px-3 py-1 font-semibold shadow-xs flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-luxury-wood" />
                  <span>Dự án Nổi Bật</span>
                </span>

                {projects.length > 1 && (
                  <span className="text-[10px] font-mono tracking-widest text-white/90 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded border border-white/20">
                    0{currentIndex + 1} / 0{projects.length}
                  </span>
                )}
              </div>

              {/* Dynamic Project Details Overlay */}
              <div className="absolute bottom-6 left-6 right-6 text-white z-10 space-y-2">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-luxury-wood font-semibold">
                  <span>{currentProject.category}</span>
                  <span>•</span>
                  <span>{currentProject.style}</span>
                </div>

                <h3 className="font-serif text-2xl md:text-3xl font-normal leading-tight group-hover:text-luxury-wood transition-colors">
                  {currentProject.title}
                </h3>

                <div className="flex items-center justify-between pt-1">
                  <p className="text-xs text-white/80 font-light">
                    Diện tích: {currentProject.area}
                  </p>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/90 underline decoration-luxury-wood underline-offset-4 group-hover:text-luxury-wood">
                    Xem dự án →
                  </span>
                </div>
              </div>
            </Link>

            {/* Slider Navigation Buttons */}
            {projects.length > 1 && (
              <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-8 h-8 rounded-full bg-black/70 border border-white/30 text-white flex items-center justify-center hover:bg-luxury-wood transition-colors shadow-md"
                  title="Dự án trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-8 h-8 rounded-full bg-black/70 border border-white/30 text-white flex items-center justify-center hover:bg-luxury-wood transition-colors shadow-md"
                  title="Dự án tiếp theo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>

          {/* Accent Frame */}
          <div className="absolute -bottom-6 -right-6 w-full h-full border border-luxury-wood/40 pointer-events-none -z-0 hidden md:block" />
        </div>
      </div>
    </section>
  );
}
