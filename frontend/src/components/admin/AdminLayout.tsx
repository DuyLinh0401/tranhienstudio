'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  FileText,
  LogOut,
  KeyRound,
  Bell,
  ChevronRight,
  ChevronDown,
  Menu as MenuIcon,
  X,
  UserCheck,
  Image as ImageIcon,
  HelpCircle,
  Building2,
  PhoneCall,
  Share2,
  Settings,
  Search,
  ShieldCheck,
  History,
  Layers,
} from 'lucide-react';

import { ToastContainer } from '@/components/ui/Toast';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

interface NavGroup {
  groupName: string;
  items: {
    name: string;
    href?: string;
    icon: any;
    subItems?: { name: string; href: string }[];
  }[];
}

const MENU_GROUPS: NavGroup[] = [
  {
    groupName: 'QUẢN LÝ NỘI DUNG',
    items: [
      { name: 'Banner', href: '/admin/banners', icon: ImageIcon },
      {
        name: 'Dịch Vụ',
        icon: Wrench,
        subItems: [
          { name: 'Danh sách dịch vụ', href: '/admin/services' },
          { name: 'Gói dịch vụ', href: '/admin/services/packages' },
        ],
      },
      {
        name: 'Dự Án',
        icon: FolderKanban,
        subItems: [
          { name: 'Tất cả dự án', href: '/admin/projects' },
          { name: 'Loại công trình', href: '/admin/projects/categories' },
          { name: 'Phong cách thiết kế', href: '/admin/projects/styles' },
          { name: 'Tag dự án', href: '/admin/projects/tags' },
        ],
      },
      {
        name: 'Bài Viết',
        icon: FileText,
        subItems: [
          { name: 'Tất cả bài viết', href: '/admin/posts' },
          { name: 'Danh mục', href: '/admin/posts/categories' },
          { name: 'Tag', href: '/admin/posts/tags' },
        ],
      },
      { name: 'FAQ', href: '/admin/faqs', icon: HelpCircle },
      { name: 'Quy Trình Làm Việc', href: '/admin/work-processes', icon: Layers },
    ],
  },
  {
    groupName: 'KHÁCH HÀNG',
    items: [
      { name: 'Yêu Cầu Tư Vấn (Leads)', href: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    groupName: 'CÀI ĐẶT',
    items: [
      { name: 'Thông Tin Doanh Nghiệp', href: '/admin/settings/company', icon: Building2 },
      { name: 'Thông Tin Liên Hệ', href: '/admin/settings/contact', icon: PhoneCall },
      { name: 'Mạng Xã Hội', href: '/admin/settings/social', icon: Share2 },
      { name: 'Cấu Hình Website', href: '/admin/settings/website', icon: Settings },
      { name: 'SEO', href: '/admin/settings/seo', icon: Search },
    ],
  },
  {
    groupName: 'HỆ THỐNG',
    items: [
      { name: 'Tài Khoản Admin', href: '/admin/users', icon: ShieldCheck },
      { name: 'Nhật Ký Hoạt Động', href: '/admin/activity-logs', icon: History },
    ],
  },
];

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    'Dịch Vụ': true,
    'Dự Án': true,
    'Bài Viết': true,
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const userStr = localStorage.getItem('admin_user');

    if (!token) {
      router.push('/admin/login');
      return;
    }

    if (userStr) {
      const parsed = JSON.parse(userStr);
      setAdminUser(parsed);

      if (parsed.mustChangePassword && pathname !== '/admin/force-change-password') {
        router.push('/admin/force-change-password');
      }
    }
  }, [pathname]);

  const toggleSubMenu = (name: string) => {
    setOpenSubMenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-cream-100 flex font-sans text-luxury-dark">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-72 bg-luxury-dark text-white flex flex-col justify-between transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } border-r border-white/10 shadow-2xl overflow-y-auto`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between sticky top-0 bg-luxury-dark z-10">
            <Link href="/admin/dashboard" className="flex items-center gap-3">
              <div className="h-9 w-auto overflow-hidden flex items-center justify-center bg-white/10 p-1 rounded border border-luxury-wood/40">
                <img
                  src="/imgs/logoIco.png"
                  alt="Trần Hiển Logo"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div>
                <span className="font-serif text-base tracking-wider uppercase font-semibold text-white block leading-none">
                  TRẦN HIỂN
                </span>
                <span className="text-[10px] text-luxury-wood tracking-widest uppercase mt-1 block font-medium">
                  INTERIOR DESIGN ADMIN
                </span>
              </div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Dashboard Single Item */}
          <div className="p-4 border-b border-white/10">
            <Link
              href="/admin/dashboard"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold transition-all border-l-2 ${
                pathname === '/admin/dashboard'
                  ? 'bg-luxury-wood/20 border-luxury-wood text-white'
                  : 'border-transparent text-white/80 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-luxury-wood" />
              <span>Dashboard Leads CRM</span>
            </Link>
          </div>

          {/* 5 Menu Groups */}
          <div className="p-4 space-y-6">
            {MENU_GROUPS.map((group) => (
              <div key={group.groupName} className="space-y-2">
                <span className="px-4 text-[10px] uppercase tracking-[0.2em] font-bold text-luxury-wood/80 block">
                  {group.groupName}
                </span>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const hasSub = item.subItems && item.subItems.length > 0;
                    const isSubOpen = openSubMenus[item.name];
                    const isSingleActive = item.href && pathname === item.href;

                    if (hasSub) {
                      return (
                        <div key={item.name} className="space-y-1">
                          <button
                            onClick={() => toggleSubMenu(item.name)}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-xs uppercase tracking-wider font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all text-left"
                          >
                            <div className="flex items-center gap-3">
                              <Icon className="w-4 h-4 text-white/50" />
                              <span>{item.name}</span>
                            </div>
                            {isSubOpen ? (
                              <ChevronDown className="w-3.5 h-3.5 text-white/50" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-white/50" />
                            )}
                          </button>

                          {isSubOpen && (
                            <div className="pl-9 space-y-1 border-l border-white/10 ml-5 my-1">
                              {item.subItems?.map((sub) => {
                                const isSubActive = pathname === sub.href;
                                return (
                                  <Link
                                    key={sub.href}
                                    href={sub.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`block px-3 py-2 text-xs transition-colors ${
                                      isSubActive
                                        ? 'text-luxury-wood font-bold bg-white/5'
                                        : 'text-white/60 hover:text-white'
                                    }`}
                                  >
                                    {sub.name}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={item.name}
                        href={item.href || '#'}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-wider font-medium transition-all border-l-2 ${
                          isSingleActive
                            ? 'bg-luxury-wood/20 border-luxury-wood text-white font-semibold'
                            : 'border-transparent text-white/70 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isSingleActive ? 'text-luxury-wood' : 'text-white/50'}`} />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 bg-black/30 sticky bottom-0">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-luxury-wood/20 border border-luxury-wood text-luxury-wood flex items-center justify-center text-xs font-bold uppercase">
              {adminUser?.fullName?.charAt(0) || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold truncate text-white">{adminUser?.fullName || 'Admin User'}</p>
              <p className="text-[10px] text-white/50 truncate">{adminUser?.email || 'admin@interior.com'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <Link
              href="/admin/force-change-password"
              className="py-1.5 px-2 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center gap-1 transition-colors"
            >
              <KeyRound className="w-3 h-3 text-luxury-wood" />
              <span>Đổi mật khẩu</span>
            </Link>
            <button
              onClick={handleLogout}
              className="py-1.5 px-2 bg-red-950/40 border border-red-800/40 hover:bg-red-900/60 text-red-200 flex items-center justify-center gap-1 transition-colors"
            >
              <LogOut className="w-3 h-3" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Right Main Content Body */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-luxury-border px-6 py-4 flex items-center justify-between shadow-xs sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-luxury-border text-luxury-dark"
            >
              <MenuIcon className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-luxury-muted mb-0.5 font-medium">
                <span>Admin</span>
                <ChevronRight className="w-3 h-3 text-luxury-muted" />
                <span className="text-luxury-wood font-semibold">{title || 'Dashboard'}</span>
              </div>
              <h1 className="font-serif text-2xl font-semibold text-luxury-dark leading-tight">
                {title || 'Tổng Quan Hệ Thống'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 text-green-800 text-xs font-semibold rounded">
              <UserCheck className="w-3.5 h-3.5 text-green-600" />
              <span>Hệ Thống Đang Hoạt Động</span>
            </div>

            <div className="w-8 h-8 rounded-full border border-luxury-border flex items-center justify-center relative text-luxury-muted hover:text-luxury-dark cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-luxury-wood rounded-full" />
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="p-6 md:p-8 flex-1 overflow-y-auto">{children}</main>
      </div>
      <ToastContainer />
    </div>
  );
}
