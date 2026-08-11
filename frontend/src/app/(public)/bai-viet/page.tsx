'use client';

import { useState, useEffect, useMemo } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import {
  ArrowUpRight,
  Clock,
  Calendar,
  Search,
  Flame,
  BookOpen,
  Sparkles,
  Mail,
  CheckCircle2,
  ChevronRight,
  X,
  User,
  Tag,
  TrendingUp,
  Filter,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface PostPublicItem {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  readTime: string;
  image: string;
  category: string;
  tags?: string[];
}

export default function PostsPage() {
  const [posts, setPosts] = useState<PostPublicItem[]>([]);
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    fetchLivePosts();
    fetchCategories();
  }, []);

  const fetchLivePosts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/posts`);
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
      const res = await fetch(`${API_BASE_URL}/public/posts/categories`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const names = data.data.map((c: any) => c.name).filter(Boolean);
        setDbCategories(names);
      }
    } catch (_err) {
      // ignore
    }
  };

  // Dynamic Categories Extraction Strictly from Database & Active Posts
  const categories = useMemo(() => {
    const set = new Set<string>();
    set.add('Tất cả');
    dbCategories.forEach((cat) => set.add(cat));
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts, dbCategories]);

  // Latest Article (Top Spotlight Hero)
  const latestPost = posts.length > 0 ? posts[0] : null;

  // Filtered Articles based on category & search
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'Tất cả' || post.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        searchQuery.trim() === '' ||
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (post.category && post.category.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, searchQuery]);

  // Trending Top 4 Posts for Sidebar
  const trendingPosts = useMemo(() => {
    return posts.slice(0, 4);
  }, [posts]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const currentDateFormatted = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#F9F8F5] font-sans text-luxury-dark selection:bg-luxury-wood selection:text-white">
      <Header />

      <main className="pt-28 pb-24">
        {/* EDITORIAL MASTHEAD & NEWS TICKER BAR */}
        <section className="bg-luxury-dark text-cream-100 border-b border-luxury-wood/20 py-2.5 px-6 md:px-12 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono text-[11px] text-cream-200 tracking-wider">
              <span className="capitalize">{currentDateFormatted}</span>
              <span className="text-luxury-wood">|</span>
              <span className="uppercase text-luxury-wood font-semibold">TẠP CHÍ ATELIER ARCH • SỐ 08/2026</span>
            </div>

            {latestPost && (
              <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap max-w-full md:max-w-xl">
                <span className="px-2 py-0.5 bg-luxury-wood text-white text-[10px] uppercase font-semibold shrink-0 tracking-wider flex items-center gap-1">
                  <Flame className="w-3 h-3" /> Mới Nhất
                </span>
                <Link
                  href={`/bai-viet/${latestPost.slug}`}
                  className="hover:text-luxury-wood transition-colors text-cream-100 truncate text-[11px]"
                >
                  {latestPost.title}
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* HERO SPOTLIGHT SECTION - LATEST ARTICLE */}
        {latestPost && !loading && selectedCategory === 'Tất cả' && !searchQuery && (
          <section className="max-w-7xl mx-auto px-6 md:px-12 mt-8 mb-16">
            <div className="relative bg-white border border-luxury-border shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 group">
              {/* Image Container (Widescreen Editorial Banner) */}
              <div className="lg:col-span-7 relative min-h-[340px] md:min-h-[460px] overflow-hidden bg-luxury-dark border-b border-luxury-border flex items-center justify-center p-8">
                {latestPost.image ? (
                  <img
                    src={latestPost.image}
                    alt={latestPost.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.92] absolute inset-0"
                  />
                ) : (
                  <div className="text-center space-y-3 relative z-10 max-w-md p-6">
                    <span className="text-xs font-mono uppercase tracking-[0.3em] text-luxury-wood block font-bold">ATELIER ARCH MAGAZINE</span>
                    <h3 className="font-serif text-2xl md:text-3xl text-cream-100 font-semibold leading-tight">{latestPost.title}</h3>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:hidden" />

                <span className="absolute top-4 left-4 z-10 px-3.5 py-1 bg-luxury-dark/95 backdrop-blur-md text-white text-[10px] uppercase font-bold tracking-widest border border-luxury-wood/40 flex items-center gap-1.5 shadow-md">
                  <Sparkles className="w-3 h-3 text-luxury-wood" /> Bài Viết Mới Nhất
                </span>
              </div>

              {/* Text & Content Container */}
              <div className="lg:col-span-5 p-8 md:p-12 flex flex-col justify-between bg-white relative">
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
                      {latestPost.category || 'Tạp Chí Kiến Trúc'}
                    </span>
                    <span className="text-xs text-luxury-muted flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-luxury-wood" /> {latestPost.date}
                    </span>
                  </div>

                  <Link href={`/bai-viet/${latestPost.slug}`}>
                    <h2 className="font-serif text-2xl md:text-4xl font-semibold leading-tight text-luxury-dark hover:text-luxury-wood transition-colors">
                      {latestPost.title}
                    </h2>
                  </Link>

                  <p className="text-xs md:text-sm text-luxury-muted leading-relaxed line-clamp-4 font-normal">
                    {latestPost.excerpt}
                  </p>
                </div>

                <div className="pt-6 mt-8 border-t border-luxury-border/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-luxury-wood/10 border border-luxury-wood/30 flex items-center justify-center text-luxury-wood font-serif font-bold text-xs">
                      {latestPost.author ? latestPost.author.charAt(0) : 'A'}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-luxury-dark">{latestPost.author || 'Atelier Studio'}</p>
                      <p className="text-[10px] text-luxury-muted flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-luxury-wood" /> {latestPost.date}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/bai-viet/${latestPost.slug}`}
                    className="group/btn inline-flex items-center gap-2 px-5 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-sm"
                  >
                    <span>Đọc Bài Mới</span>
                    <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SEARCH & CATEGORIES FILTER BAR */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-12">
          <div className="bg-white p-4 md:p-6 border border-luxury-border shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Category Navigation Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar scroll-smooth">
              <span className="text-xs text-luxury-muted font-semibold uppercase tracking-wider flex items-center gap-1 pr-2 shrink-0">
                <Filter className="w-3.5 h-3.5 text-luxury-wood" /> Lọc bài:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 border ${
                    selectedCategory === cat
                      ? 'bg-luxury-dark text-white border-luxury-dark shadow-sm'
                      : 'bg-cream-50 text-luxury-dark border-luxury-border/80 hover:bg-cream-200 hover:border-luxury-wood'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Live Search Input */}
            <div className="relative min-w-[240px] md:min-w-[300px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-muted" />
              <input
                type="text"
                placeholder="Tìm bài viết, chủ đề, nội thất..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2 bg-cream-50 text-xs text-luxury-dark border border-luxury-border focus:outline-none focus:border-luxury-wood transition-colors placeholder:text-luxury-muted/70"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-muted hover:text-luxury-dark"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* MAIN EDITORIAL CONTENT GRID (8 COLS MAIN + 4 COLS SIDEBAR) */}
        <section className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* LEFT MAIN NEWS FEED (8 COLS) */}
            <div className="lg:col-span-8 space-y-10">
              <div className="flex items-center justify-between border-b border-luxury-border pb-4">
                <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-luxury-wood" />
                  {selectedCategory === 'Tất cả' && !searchQuery
                    ? 'Tất Cả Bài Viết Tạp Chí'
                    : `Kết Quả: ${filteredPosts.length} Bài Viết`}
                </h3>
                <span className="text-xs text-luxury-muted font-mono">
                  Hiển thị {filteredPosts.length} / {posts.length}
                </span>
              </div>

              {loading ? (
                <div className="py-24 text-center space-y-3">
                  <div className="w-8 h-8 border-2 border-luxury-wood border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-luxury-muted uppercase tracking-widest">Đang tải tạp chí tin tức...</p>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="py-20 text-center bg-white border border-luxury-border p-8 space-y-4">
                  <BookOpen className="w-12 h-12 text-luxury-muted/40 mx-auto" />
                  <h4 className="font-serif text-xl font-semibold">Không Tìm Thấy Bài Viết Thích Hợp</h4>
                  <p className="text-xs text-luxury-muted max-w-md mx-auto">
                    Thử tìm kiếm với từ khóa khác hoặc chuyển sang chuyên mục tin tức khác để xem thêm nội dung.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('Tất cả');
                    }}
                    className="px-5 py-2 bg-luxury-dark text-white text-xs font-semibold uppercase tracking-wider hover:bg-luxury-wood transition-colors"
                  >
                    Xóa Bộ Lọc Tìm Kiếm
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {filteredPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="group bg-white border border-luxury-border hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="space-y-4 p-5">
                        {/* Post Thumbnail */}
                        <div className="aspect-16/10 overflow-hidden border border-luxury-border/60 relative bg-luxury-dark flex items-center justify-center p-4">
                          {post.image ? (
                            <img
                              src={post.image}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 absolute inset-0"
                            />
                          ) : (
                            <div className="text-center space-y-1 relative z-10 p-2">
                              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-luxury-wood block font-bold">TẠP CHÍ ATELIER</span>
                              <p className="font-serif text-xs text-cream-100 line-clamp-2 leading-snug font-medium">{post.title}</p>
                            </div>
                          )}
                          <span className="absolute top-3 left-3 z-20 px-2.5 py-1 bg-luxury-dark/95 text-white text-[10px] uppercase font-semibold tracking-wider border border-luxury-wood/40">
                            {post.category}
                          </span>
                        </div>

                        {/* Post Meta */}
                        <div className="flex items-center justify-between text-[11px] text-luxury-muted pt-1">
                          <span className="flex items-center gap-1 font-medium text-luxury-dark">
                            <Calendar className="w-3.5 h-3.5 text-luxury-wood" /> {post.date}
                          </span>
                          <span className="flex items-center gap-1 font-medium text-luxury-muted">
                            <User className="w-3 h-3 text-luxury-wood" /> {post.author || 'Atelier'}
                          </span>
                        </div>

                        {/* Title */}
                        <Link href={`/bai-viet/${post.slug}`}>
                          <h4 className="font-serif text-xl font-semibold leading-snug group-hover:text-luxury-wood transition-colors">
                            {post.title}
                          </h4>
                        </Link>

                        {/* Excerpt */}
                        <p className="text-xs text-luxury-muted line-clamp-3 leading-relaxed">{post.excerpt}</p>
                      </div>

                      {/* Footer Link */}
                      <div className="px-5 py-3.5 bg-cream-50/50 border-t border-luxury-border/50 flex justify-between items-center text-xs font-semibold text-luxury-dark group-hover:bg-luxury-wood group-hover:text-white transition-colors duration-300">
                        <span>Đọc Chi Tiết</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR - NEWSROOM HIGHLIGHTS (4 COLS) */}
            <aside className="lg:col-span-4 space-y-8">
              {/* TRENDING TOP 4 LIST */}
              <div className="bg-white border border-luxury-border p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-luxury-border pb-3">
                  <h4 className="font-serif text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-luxury-wood" /> Đọc Nhiều Nhất
                  </h4>
                  <span className="text-[10px] uppercase font-mono tracking-widest text-luxury-muted">Top Editorial</span>
                </div>

                <div className="space-y-5">
                  {trendingPosts.map((post, idx) => (
                    <Link
                      key={post.slug}
                      href={`/bai-viet/${post.slug}`}
                      className="group flex items-start gap-4 pb-4 border-b border-luxury-border/40 last:border-0 last:pb-0"
                    >
                      <span className="font-serif text-2xl font-bold text-luxury-wood/40 group-hover:text-luxury-wood transition-colors leading-none shrink-0 w-6">
                        0{idx + 1}
                      </span>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-luxury-wood">
                          {post.category}
                        </span>
                        <h5 className="font-serif text-sm font-semibold group-hover:text-luxury-wood transition-colors leading-snug line-clamp-2">
                          {post.title}
                        </h5>
                        <p className="text-[11px] text-luxury-muted flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-luxury-wood" /> {post.date}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* EDITORIAL QUOTE / EXPERT COLUMN CARD */}
              <div className="bg-luxury-dark text-cream-100 p-6 border border-luxury-wood/40 shadow-lg relative overflow-hidden space-y-4">
                <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-3 font-serif text-8xl font-bold text-luxury-wood/10 pointer-events-none">
                  “
                </div>
                <span className="inline-block px-2.5 py-0.5 bg-luxury-wood text-white text-[10px] uppercase tracking-widest font-semibold">
                  Góc Chuyên Gia
                </span>
                <p className="font-serif italic text-sm md:text-base leading-relaxed text-cream-200">
                  "Kiến trúc thượng lưu không chỉ nằm ở vật liệu đắt giá, mà ở cách ánh sáng và chất liệu gỗ hòa quyện tôn vinh từng khoảnh khắc sống."
                </p>
                <div className="pt-2 flex items-center gap-3 border-t border-cream-100/10">
                  <div className="w-8 h-8 rounded-full bg-luxury-wood text-white font-serif font-bold text-xs flex items-center justify-center">
                    KTS
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">KTS. Lê Hoàng Nam</p>
                    <p className="text-[10px] text-cream-200/70">Giám đốc Thiết kế Atelier Arch</p>
                  </div>
                </div>
              </div>

              {/* NEWSLETTER SUBSCRIPTION BOX */}
              <div className="bg-cream-200/60 border border-luxury-border p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-luxury-wood" />
                  <h4 className="font-serif text-lg font-semibold">Nhận Bản Tin Tạp Chí</h4>
                </div>
                <p className="text-xs text-luxury-muted leading-relaxed">
                  Cập nhật các bài viết chuyên sâu về xu hướng thiết kế nội thất gỗ óc chó cao cấp 2 tuần/lần.
                </p>

                {subscribed ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Đã đăng ký thành công! Cảm ơn bạn.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="space-y-3">
                    <input
                      type="email"
                      required
                      placeholder="Email của bạn..."
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white text-xs border border-luxury-border text-luxury-dark focus:outline-none focus:border-luxury-wood"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>Đăng Ký Đọc Tin</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
