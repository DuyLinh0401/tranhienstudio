'use client';

import AdminLayout from '@/components/admin/AdminLayout';

const MOCK_LOGS = [
  { id: '1', user: 'Quản Trị Viên (Super Admin)', action: 'UPDATE_PROJECT', module: 'Projects', target: 'Biệt Thự Đơn Lập Ecopark Grand', ip: '192.168.1.15', createdAt: '2026-07-28 21:05:12' },
  { id: '2', user: 'Quản Trị Viên (Super Admin)', action: 'GRANT_USER_TEMP_PASSWORD', module: 'Users', target: 'Gmail: hoangnam@gmail.com', ip: '192.168.1.15', createdAt: '2026-07-28 20:45:00' },
  { id: '3', user: 'KTS. Lê Hoàng Nam', action: 'CHANGE_LEAD_STATUS', module: 'Leads CRM', target: 'Lead #1024 -> CONSULTING', ip: '113.190.22.8', createdAt: '2026-07-28 19:30:22' },
  { id: '4', user: 'Quản Trị Viên (Super Admin)', action: 'LOGIN_SUCCESS', module: 'Auth', target: 'Admin Portal Login', ip: '192.168.1.15', createdAt: '2026-07-28 18:12:00' },
];

export default function AdminActivityLogsPage() {
  return (
    <AdminLayout title="Nhật Ký Hoạt Động (Activity Logs)" subtitle="Xem lịch sử thao tác của các tài khoản quản trị (Chỉ xem - Read Only)">
      <div className="space-y-6">
        <div className="bg-white p-6 border border-luxury-border shadow-xs flex justify-between items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold">Lịch Sử Hệ Thống</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Nhật ký hoạt động bảo mật hệ thống (Không cho phép chỉnh sửa hoặc xóa)</p>
          </div>
          <span className="px-3 py-1 bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold rounded">
            🔒 READ ONLY LOGS
          </span>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
              <tr>
                <th className="py-3.5 px-4">Thời Gian</th>
                <th className="py-3.5 px-4">Người Thực Hiện</th>
                <th className="py-3.5 px-4">Hành Động</th>
                <th className="py-3.5 px-4">Module</th>
                <th className="py-3.5 px-4">Đối Tượng Tác Động</th>
                <th className="py-3.5 px-4">Địa Chỉ IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-border/50">
              {MOCK_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-cream-50 font-mono text-[11px]">
                  <td className="py-4 px-4 text-luxury-muted">{log.createdAt}</td>
                  <td className="py-4 px-4 font-sans font-semibold text-luxury-dark">{log.user}</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 bg-cream-200 border border-luxury-border font-bold text-luxury-wood">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-sans">{log.module}</td>
                  <td className="py-4 px-4 font-sans font-medium">{log.target}</td>
                  <td className="py-4 px-4 text-luxury-muted">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
