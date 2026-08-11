'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import { ChevronLeft, ChevronRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

import ScrollReveal from '@/components/ui/ScrollReveal';

import 'swiper/css';
import 'swiper/css/navigation';

interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  style: string;
  area: string;
  bedrooms: string;
  year: string;
  coverImage: string;
  location: string;
}

const SAMPLE_PROJECTS: ProjectItem[] = [
  {
    id: '1',
    title: 'Biệt thự Đơn lập Ecopark Grand',
    slug: 'biet-thu-don-lap-ecopark-grand',
    category: 'Biệt Thự',
    style: 'Modern Classic',
    area: '520m²',
    bedrooms: '4 Phòng ngủ',
    year: '2025',
    coverImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop',
    location: 'Hưng Yên',
  },
  {
    id: '2',
    title: 'Sky Villa Penthouse Serenity',
    slug: 'sky-villa-penthouse-serenity',
    category: 'Penthouse',
    style: 'Minimal Luxury',
    area: '340m²',
    bedrooms: '3 Phòng ngủ',
    year: '2025',
    coverImage: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1200&auto=format&fit=crop',
    location: 'TP. Hồ Chí Minh',
  },
  {
    id: '3',
    title: 'Căn hộ Đôi Heritage West Lake',
    slug: 'can-ho-doi-heritage-west-lake',
    category: 'Chung cư Cao cấp',
    style: 'Wabi Sabi Luxury',
    area: '260m²',
    bedrooms: '3 Phòng ngủ',
    year: '2024',
    coverImage: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop',
    location: 'Tây Hồ, Hà Nội',
  },
  {
    id: '4',
    title: 'Nhà Phố Kiến Trúc Bán Cổ Điển',
    slug: 'nha-pho-kien-truc-ban-co-dien',
    category: 'Nhà Phố',
    style: 'Neoclassic',
    area: '410m²',
    bedrooms: '5 Phòng ngủ',
    year: '2024',
    coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop',
    location: 'Đà Nẵng',
  },
];

const CATEGORIES = ['Tất cả', 'Biệt Thự', 'Penthouse', 'Chung cư Cao cấp', 'Nhà Phố'];

export default function ProjectShowcaseSection() {
  const [activeTab, setActiveTab] = useState('Tất cả');
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(SAMPLE_PROJECTS);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/projects`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setProjectsList(data.data);
      }
    } catch (_err) {
      // Keep sample fallback
    }
  };

  const filteredProjects =
    activeTab === 'Tất cả'
      ? projectsList
      : projectsList.filter((p) => p.category.toLowerCase().includes(activeTab.toLowerCase()));

  return (
    <section id="du-an" className="py-28 bg-white border-t border-luxury-border/60">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Title Header */}
        <ScrollReveal direction="up" delay={0.1}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-luxury-wood font-semibold">
                Portfolio & Showcase
              </span>
              <h2 className="font-serif text-4xl md:text-6xl text-luxury-dark font-normal mt-2">
                Dự Án Đã Thực Hiện
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveTab(cat)}
                    className={`px-4 py-2 text-xs uppercase tracking-wider font-medium transition-all duration-300 ${
                      activeTab === cat
                        ? 'bg-luxury-dark text-white shadow-md'
                        : 'bg-cream-100 text-luxury-muted hover:text-luxury-dark border border-luxury-border'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <Link
                href="/du-an"
                className="px-5 py-2.5 bg-luxury-wood text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-dark transition-colors inline-flex items-center gap-1.5 shrink-0"
              >
                <span>Xem Tất Cả Dự Án</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Swiper Slider */}
        <ScrollReveal direction="up" delay={0.25}>
          <div className="relative">
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={30}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1208: { slidesPerView: 3 },
            }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            navigation={{
              prevEl: '.project-prev-btn',
              nextEl: '.project-next-btn',
            }}
            className="pb-12"
          >
            {filteredProjects.map((project) => (
              <SwiperSlide key={project.id}>
                <Link href={`/du-an/${project.slug}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="group relative bg-cream-100 border border-luxury-border overflow-hidden flex flex-col h-full cursor-pointer"
                  >
                    {/* Image Showcase */}
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 text-[10px] uppercase tracking-widest text-luxury-dark font-semibold">
                        {project.style}
                      </div>
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-luxury-dark shadow-xl">
                          <Maximize2 className="w-5 h-5" />
                        </span>
                      </div>
                    </div>

                    {/* Project Info */}
                    <div className="p-6 flex flex-col flex-grow justify-between bg-white">
                      <div>
                        <span className="text-[11px] uppercase tracking-widest text-luxury-wood font-medium">
                          {project.location} • {project.year}
                        </span>
                        <h3 className="font-serif text-2xl text-luxury-dark font-normal mt-1 group-hover:text-luxury-wood transition-colors">
                          {project.title}
                        </h3>
                      </div>

                      <div className="pt-6 border-t border-luxury-border/40 mt-6 flex items-center justify-between text-xs text-luxury-muted">
                        <span>
                          {project.area} • {project.bedrooms}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-luxury-dark group-hover:text-luxury-wood transition-colors">
                          Chi tiết <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Navigation Controls */}
          <div className="flex items-center justify-end gap-3 mt-4">
            <button className="project-prev-btn w-12 h-12 border border-luxury-dark/30 flex items-center justify-center text-luxury-dark hover:bg-luxury-dark hover:text-white transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className="project-next-btn w-12 h-12 border border-luxury-dark/30 flex items-center justify-center text-luxury-dark hover:bg-luxury-dark hover:text-white transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>
);
}
