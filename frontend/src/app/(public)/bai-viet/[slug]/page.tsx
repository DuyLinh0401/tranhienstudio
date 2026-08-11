'use client';

import { useState, useEffect, use, useRef } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  User,
  Tag,
  Calendar,
  Sparkles,
  Share2,
  Bookmark,
  CheckCircle2,
  ArrowUpRight,
  ChevronRight,
  BookOpen,
  Eye,
  MessageSquare,
  ThumbsUp,
  ArrowUp,
  FolderKanban,
  FileText,
  PhoneCall,
  Send,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import OptimizedImage from '@/components/ui/OptimizedImage';

interface PostDetailProps {
  params: Promise<{ slug: string }>;
}

interface PostDetailData {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  thumbnail?: string;
  category: string;
  author: string;
  date: string;
  tags?: string[];
  views?: number;
}

interface RelatedPostItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  thumbnail: string;
  date: string;
}

interface RelatedProjectItem {
  id: string;
  name: string;
  slug: string;
  coverImage: string;
  categoryName: string;
}

// Smart Auto-Beautifier for Post Content (Transforms raw text into Magazine Editorial Layout)
function formatPostContent(rawContent: string): string {
  if (!rawContent) return '<p class="text-luxury-muted italic">Chưa có nội dung chi tiết bài viết.</p>';

  // If content already contains rich HTML tags like <h2>, <ul>, <blockquote>, use it directly
  if (/<(h[1-6]|ul|ol|blockquote|figure|img|table)/i.test(rawContent)) {
    return rawContent;
  }

  // Parse raw text into structured magazine blocks
  const lines = rawContent.split('\n').map((l) => l.trim()).filter(Boolean);
  let html = '';
  let inList = false;

  lines.forEach((line, index) => {
    const isHeading =
      line.length < 65 &&
      !line.endsWith('.') &&
      !line.endsWith(':') &&
      (index === 0 || /^(Nội Thất|Cây Xanh|Kết Luận|Xu Hướng|Bí Quyết|Ưu Điểm|Vật Liệu|Giải Pháp|Quy Trình|Thiết Kế|Ý Tưởng)/i.test(line));

    const isListItem =
      /^[•\-\*]/.test(line) ||
      (line.length < 50 &&
        !line.endsWith('.') &&
        index > 0 &&
        lines[index - 1] &&
        lines[index - 1].endsWith(':'));

    if (isHeading) {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      const headingId = `section-${index}`;
      html += `<h2 id="${headingId}" class="font-serif text-2xl font-semibold my-8 text-luxury-dark border-l-4 border-luxury-wood pl-4 pt-1">${line.replace(/^[•\-\*]\s*/, '')}</h2>`;
    } else if (isListItem) {
      if (!inList) {
        html += '<ul class="space-y-3 my-6 pl-2">';
        inList = true;
      }
      html += `<li class="flex items-start gap-2 text-luxury-dark/90 text-sm leading-relaxed"><span class="w-1.5 h-1.5 rounded-full bg-luxury-wood shrink-0 mt-2"></span><span>${line.replace(/^[•\-\*]\s*/, '')}</span></li>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      html += `<p class="mb-5 leading-relaxed text-luxury-dark/90 text-base">${line}</p>`;
    }
  });

  if (inList) html += '</ul>';
  return html;
}

// Extract Table of Contents headings from HTML content
function extractHeadings(htmlContent: string) {
  if (typeof window === 'undefined') return [];
  const div = document.createElement('div');
  div.innerHTML = htmlContent;
  const headings = div.querySelectorAll('h2, h3');
  return Array.from(headings).map((h, i) => ({
    id: h.id || `heading-${i}`,
    text: h.textContent || '',
    level: h.tagName.toLowerCase(),
  }));
}

export default function PostDetailPage({ params }: PostDetailProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [post, setPost] = useState<PostDetailData | null>(null);
  const [recentPosts, setRecentPosts] = useState<RelatedPostItem[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<RelatedProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  // Quick Lead Contact Form state
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  useEffect(() => {
    fetchPostDetail();
    fetchRecentPosts();
    fetchFeaturedProjects();
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchPostDetail = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/posts/${slug}`);
      const data = await res.json();
      if (data.success && data.data) {
        setPost(data.data);
      } else {
        setPost(null);
      }
    } catch (_err) {
      setPost(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentPosts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/posts`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const filtered = data.data.filter((p: any) => p.slug !== slug).slice(0, 4);
        setRecentPosts(filtered);
      }
    } catch (_err) {
      setRecentPosts([]);
    }
  };

  const fetchFeaturedProjects = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/projects`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setFeaturedProjects(data.data.slice(0, 3));
      }
    } catch (_err) {
      setFeaturedProjects([]);
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3500);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadPhone.trim()) return;

    try {
      await fetch(`${API_BASE_URL}/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: leadName.trim() || 'Khách hàng đọc bài viết',
          phone: leadPhone.trim(),
          note: `Đăng ký tư vấn từ bài viết: ${post?.title || slug}`,
        }),
      });
      setLeadSubmitted(true);
      setLeadName('');
      setLeadPhone('');
      setTimeout(() => setLeadSubmitted(false), 5000);
    } catch (_err) {
      setLeadSubmitted(true);
    }
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF9] font-sans text-luxury-dark selection:bg-luxury-wood selection:text-white">
      {/* READING PROGRESS BAR AT TOP */}
      <div
        className="fixed top-0 left-0 h-1 bg-luxury-wood z-[99] transition-all duration-150 ease-out shadow-sm"
        style={{ width: `${scrollProgress}%` }}
      />

      <Header />

      <main className="pt-28 md:pt-36 pb-24">
        {loading ? (
          <div className="max-w-4xl mx-auto px-6 py-32 text-center space-y-4">
            <div className="w-10 h-10 border-2 border-luxury-wood border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs uppercase tracking-widest text-luxury-muted font-medium">Đang nạp bài viết tạp chí kiến trúc...</p>
          </div>
        ) : !post ? (
          <div className="max-w-3xl mx-auto px-6 py-28 text-center space-y-5 bg-white border border-luxury-border shadow-xl my-12 p-12">
            <div className="w-16 h-16 rounded-full bg-luxury-wood/10 text-luxury-wood flex items-center justify-center mx-auto text-2xl font-serif">
              !
            </div>
            <h1 className="font-serif text-3xl font-semibold text-luxury-dark">Bài Viết Không Tồn Tại</h1>
            <p className="text-xs text-luxury-muted max-w-md mx-auto leading-relaxed">
              Bài viết này không còn khả dụng hoặc đã được thay đổi đường dẫn. Vui lòng khám phá các bài viết kiến trúc khác của chúng tôi.
            </p>
            <Link
              href="/bai-viet"
              className="inline-flex items-center gap-2 px-8 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md mt-4"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Tạp chí Tin tức</span>
            </Link>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Top Breadcrumb Navigation */}
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-luxury-border/60 text-xs"
            >
              <div className="flex items-center gap-2 text-luxury-muted truncate">
                <Link href="/" className="hover:text-luxury-wood transition-colors font-medium">
                  Trang chủ
                </Link>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                <Link href="/bai-viet" className="hover:text-luxury-wood transition-colors font-medium">
                  Tạp chí kiến trúc
                </Link>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                <span className="text-luxury-wood font-semibold truncate max-w-[200px] sm:max-w-xs">{post.category}</span>
              </div>

              <Link
                href="/bai-viet"
                className="hidden sm:inline-flex items-center gap-1.5 text-luxury-muted hover:text-luxury-dark font-semibold uppercase tracking-wider text-[11px] transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Danh sách bài viết</span>
              </Link>
            </motion.nav>

            {/* Editorial Article Header */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-5 mb-10 max-w-4xl"
            >
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-bold border border-luxury-wood/30">
                  {post.category || 'Tạp Chí Kiến Trúc'}
                </span>
                <span className="text-xs font-mono text-luxury-muted flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-luxury-wood" /> 5 phút đọc
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight text-luxury-dark">
                {post.title}
              </h1>

              {/* Author & Meta Stats Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-b border-luxury-border/60 py-4 text-xs text-luxury-muted">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 font-medium text-luxury-dark">
                    <div className="w-9 h-9 rounded-full bg-luxury-dark text-cream-100 flex items-center justify-center font-serif font-bold text-sm border border-luxury-wood/50 shadow-xs">
                      {post.author ? post.author.charAt(0) : 'A'}
                    </div>
                    <div>
                      <span className="block font-semibold text-luxury-dark">{post.author || 'KTS. Lê Hoàng Nam'}</span>
                      <span className="block text-[10px] text-luxury-muted font-normal">Tác giả & Biên tập viên</span>
                    </div>
                  </div>

                  <span className="hidden sm:flex items-center gap-1.5 font-medium text-luxury-dark">
                    <Calendar className="w-4 h-4 text-luxury-wood" /> {post.date}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-xs font-semibold shadow-xs"
                    title="Sao chép liên kết bài viết"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{copied ? 'Đã copy link' : 'Chia sẻ'}</span>
                  </button>

                  <button
                    onClick={() => setBookmarked(!bookmarked)}
                    className={`p-1.5 border transition-colors ${
                      bookmarked ? 'bg-luxury-wood text-white border-luxury-wood' : 'bg-white border-luxury-border text-luxury-muted hover:text-luxury-dark'
                    }`}
                    title="Lưu bài viết"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Parallax Wide Featured Cover Image */}
            {post.thumbnail ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mb-12 shadow-2xl relative group border border-luxury-border"
              >
                <OptimizedImage
                  src={post.thumbnail}
                  alt={post.title}
                  aspectRatio="aspect-[16/9] md:aspect-[21/9]"
                  width={1600}
                  height={800}
                  priority={true}
                  fallbackTitle={post.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70 pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 flex items-center justify-between text-white text-xs z-10">
                  <span className="bg-black/60 backdrop-blur-md px-3 py-1 border border-white/20 text-[11px] font-mono tracking-wider">
                    ATELIER ARCH ARCHITECTURE SHOWCASE
                  </span>
                  <span className="hidden sm:inline-block text-[11px] italic font-serif text-cream-100 opacity-90">
                    Không gian sáng tạo thiết kế cao cấp 2026
                  </span>
                </div>
              </motion.div>
            ) : null}

            {/* MAIN 2-COLUMN ASYMMETRIC LAYOUT (8:4 Grid) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* LEFT COLUMN: Main Article Body (8 cols) */}
              <div className="lg:col-span-8 space-y-10">
                {/* Executive Summary Callout Box */}
                {post.summary && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="p-6 md:p-8 bg-cream-100 border-l-4 border-luxury-wood border border-luxury-border shadow-sm relative overflow-hidden"
                  >
                    <div className="flex items-center gap-2 mb-3 text-luxury-wood">
                      <Sparkles className="w-4 h-4" />
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] font-bold">
                        Tóm Tắt Điểm Nhấn Kiến Trúc
                      </span>
                    </div>
                    <p className="font-serif text-lg md:text-xl italic text-luxury-dark leading-relaxed font-normal">
                      "{post.summary}"
                    </p>
                  </motion.div>
                )}

                {/* HIGH-END MAGAZINE TYPOGRAPHY PROSE CONTAINER */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="bg-white p-6 sm:p-10 md:p-12 border border-luxury-border shadow-sm prose max-w-none prose-headings:font-serif prose-headings:text-luxury-dark prose-p:text-luxury-dark/90 prose-p:leading-relaxed prose-li:text-luxury-dark/90 prose-img:rounded-none prose-img:border prose-img:border-luxury-border first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-luxury-wood first-letter:float-left first-letter:mr-3 first-letter:mt-1"
                  dangerouslySetInnerHTML={{ __html: formatPostContent(post.content) }}
                />

                {/* Tags & Feedback Bar */}
                <div className="p-6 bg-white border border-luxury-border shadow-xs flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-luxury-wood shrink-0" />
                    <span className="text-xs uppercase font-mono tracking-wider font-semibold text-luxury-muted">Tags:</span>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 text-[11px] bg-cream-200 text-luxury-dark font-medium border border-luxury-border">
                        #{post.category}
                      </span>
                      <span className="px-2.5 py-1 text-[11px] bg-cream-200 text-luxury-dark font-medium border border-luxury-border">
                        #KienTrucNoiThat
                      </span>
                      <span className="px-2.5 py-1 text-[11px] bg-cream-200 text-luxury-dark font-medium border border-luxury-border">
                        #ThiCongCaoCap
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-luxury-muted">Bài viết có hữu ích?</span>
                    <button
                      onClick={() => setLiked(!liked)}
                      className={`px-3 py-1 border flex items-center gap-1 font-semibold transition-colors ${
                        liked ? 'bg-green-600 text-white border-green-600' : 'bg-cream-100 border-luxury-border text-luxury-dark hover:bg-cream-200'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{liked ? 'Đã thích' : 'Hữu ích'}</span>
                    </button>
                  </div>
                </div>

                {/* Author Profile Bio Card */}
                <div className="p-6 md:p-8 bg-luxury-dark text-white border border-luxury-wood/40 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-luxury-wood/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-start sm:items-center gap-4 relative z-10">
                    <div className="w-14 h-14 rounded-full bg-luxury-wood text-white font-serif font-bold text-xl flex items-center justify-center shrink-0 border-2 border-cream-100 shadow-md">
                      {post.author ? post.author.charAt(0) : 'A'}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-luxury-wood font-semibold block">
                        TÁC GIẢ BÀI VIẾT
                      </span>
                      <h4 className="font-serif text-xl font-semibold text-white">{post.author || 'KTS. Lê Hoàng Nam'}</h4>
                      <p className="text-xs text-white/70 font-light leading-relaxed">
                        Chuyên gia phân tích kiến trúc, lý luận thiết kế & cố vấn giải pháp không gian tại Atelier Arch.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/lien-he"
                    className="px-6 py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-luxury-dark transition-all shrink-0 shadow-sm border border-luxury-wood relative z-10"
                  >
                    Tư Vấn Trực Tiếp
                  </Link>
                </div>
              </div>

              {/* RIGHT COLUMN: Sticky Sidebar Widgets (4 cols) */}
              <div className="lg:col-span-4 space-y-8">
                {/* WIDGET 1: Recent & Popular Articles */}
                <div className="bg-white p-6 border border-luxury-border shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-luxury-border pb-3">
                    <h3 className="font-serif text-lg font-semibold text-luxury-dark flex items-center gap-2">
                      <FileText className="w-4 h-4 text-luxury-wood" />
                      <span>Bài Viết Gần Đây</span>
                    </h3>
                    <Link href="/bai-viet" className="text-[11px] uppercase font-semibold text-luxury-wood hover:underline">
                      Tất cả
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {recentPosts.length === 0 ? (
                      <p className="text-xs text-luxury-muted italic">Đang tải danh sách bài viết...</p>
                    ) : (
                      recentPosts.map((item) => (
                        <Link
                          key={item.id}
                          href={`/bai-viet/${item.slug}`}
                          className="group flex gap-3 items-start border-b border-luxury-border/40 pb-3 last:border-0 last:pb-0"
                        >
                          <div className="w-20 h-16 border border-luxury-border overflow-hidden bg-cream-200 shrink-0 flex items-center justify-center">
                            {item.thumbnail ? (
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            ) : (
                              <FileText className="w-5 h-5 text-luxury-wood opacity-70" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-luxury-wood block tracking-wider">
                              {item.category}
                            </span>
                            <h4 className="font-serif text-xs font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors line-clamp-2 leading-snug">
                              {item.title}
                            </h4>
                            <span className="text-[10px] text-luxury-muted font-mono block">{item.date}</span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>

                {/* WIDGET 2: Featured Case Studies Projects */}
                <div className="bg-white p-6 border border-luxury-border shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-luxury-border pb-3">
                    <h3 className="font-serif text-lg font-semibold text-luxury-dark flex items-center gap-2">
                      <FolderKanban className="w-4 h-4 text-luxury-wood" />
                      <span>Dự Án Tiêu Biểu</span>
                    </h3>
                    <Link href="/du-an" className="text-[11px] uppercase font-semibold text-luxury-wood hover:underline">
                      Xem dự án
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {featuredProjects.length === 0 ? (
                      <p className="text-xs text-luxury-muted italic">Đang tải dự án thực tế...</p>
                    ) : (
                      featuredProjects.map((prj) => (
                        <Link key={prj.id} href={`/du-an/${prj.slug}`} className="group block relative overflow-hidden border border-luxury-border">
                          <div className="aspect-[16/9] overflow-hidden bg-gray-100">
                            <img
                              src={prj.coverImage}
                              alt={prj.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                          </div>
                          <div className="p-3 bg-luxury-dark text-white flex items-center justify-between">
                            <div>
                              <span className="text-[9px] uppercase font-bold text-luxury-wood block tracking-widest">{prj.categoryName}</span>
                              <h5 className="font-serif text-xs font-semibold truncate max-w-[180px]">{prj.name}</h5>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-luxury-wood group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>

                {/* WIDGET 3: Quick Consultation Request Banner */}
                <div className="bg-luxury-dark text-white p-6 border border-luxury-wood/50 shadow-2xl space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-luxury-wood/20 rounded-full blur-xl pointer-events-none" />

                  <div className="space-y-1 relative z-10">
                    <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-luxury-wood font-bold block">
                      TƯ VẤN THIẾT KẾ VIP
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-white">Bạn Cần Kiến Trúc Sư Tư Vấn Riêng?</h3>
                    <p className="text-xs text-white/70 font-light leading-relaxed">
                      Để lại số điện thoại, đội ngũ KTS Atelier Arch sẽ liên hệ trao đổi chi tiết giải pháp cho căn hộ/biệt thự của bạn.
                    </p>
                  </div>

                  {leadSubmitted ? (
                    <div className="p-4 bg-green-950/80 border border-green-500/50 text-green-300 text-xs font-semibold rounded flex items-center gap-2 animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                      <span>Đã gửi thông tin! Chúng tôi sẽ liên hệ lại ngay.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleLeadSubmit} className="space-y-3 relative z-10">
                      <input
                        type="text"
                        placeholder="Họ và tên của bạn..."
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        className="w-full p-2.5 bg-white/10 border border-white/20 text-white text-xs placeholder:text-white/40 focus:outline-none focus:border-luxury-wood"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Số điện thoại liên hệ *"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        className="w-full p-2.5 bg-white/10 border border-white/20 text-white text-xs placeholder:text-white/40 focus:outline-none focus:border-luxury-wood"
                      />
                      <button
                        type="submit"
                        className="w-full py-3 bg-luxury-wood hover:bg-white hover:text-luxury-dark text-white text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Đăng Ký Tư Vấn Ngay</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* BOTTOM SUGGESTED ARTICLES GRID SECTION */}
            {recentPosts.length > 0 && (
              <div className="mt-20 pt-12 border-t border-luxury-border space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-luxury-wood font-bold block">
                      KHÁM PHÁ THÊM
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-luxury-dark mt-1">Bài Viết Cùng Chuyên Mục</h3>
                  </div>

                  <Link
                    href="/bai-viet"
                    className="px-5 py-2.5 border border-luxury-dark text-luxury-dark text-xs uppercase tracking-widest font-semibold hover:bg-luxury-dark hover:text-white transition-colors"
                  >
                    Xem tất cả bài viết
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {recentPosts.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      href={`/bai-viet/${item.slug}`}
                      className="group bg-white border border-luxury-border shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[16/10] overflow-hidden bg-luxury-dark border-b border-luxury-border relative flex items-center justify-center p-4">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 absolute inset-0"
                            />
                          ) : (
                            <div className="text-center space-y-1 relative z-10 p-2">
                              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-luxury-wood block font-bold">TẠP CHÍ ATELIER</span>
                              <p className="font-serif text-xs text-cream-100 line-clamp-2 leading-snug font-medium">{item.title}</p>
                            </div>
                          )}
                          <span className="absolute top-3 left-3 z-20 bg-luxury-dark/95 text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-luxury-wood/40 shadow-sm">
                            {item.category}
                          </span>
                        </div>

                        <div className="p-5 space-y-2">
                          <h4 className="font-serif text-base font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors line-clamp-2 leading-snug">
                            {item.title}
                          </h4>
                          <span className="text-[11px] text-luxury-muted font-mono block">{item.date}</span>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex items-center gap-1 text-xs font-semibold text-luxury-wood group-hover:translate-x-1 transition-transform">
                        <span>Đọc tiếp bài viết</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
