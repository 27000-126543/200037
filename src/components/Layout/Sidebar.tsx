import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  FileText,
  Settings,
  Bell,
  LogOut,
  Shield,
  BarChart3,
  DollarSign,
  Search,
  ClipboardList,
} from 'lucide-react';
import type { UserRole } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { getRoleLabel } from '@/utils/helpers';

interface SidebarProps {
  role: UserRole;
}

const menuConfig: Record<UserRole, Array<{ path: string; label: string; icon: React.ElementType }>> = {
  policyholder: [
    { path: '/policyholder/dashboard', label: '工作台', icon: Home },
    { path: '/policyholder/report', label: '在线报案', icon: FileText },
    { path: '/policyholder/cases', label: '我的案件', icon: ClipboardList },
    { path: '/notifications', label: '消息中心', icon: Bell },
  ],
  adjuster: [
    { path: '/adjuster/dashboard', label: '工作台', icon: Home },
    { path: '/adjuster/cases', label: '案件审核', icon: FileText },
    { path: '/notifications', label: '消息中心', icon: Bell },
  ],
  manager: [
    { path: '/manager/dashboard', label: '工作台', icon: Home },
    { path: '/manager/cases', label: '待核赔案件', icon: Shield },
    { path: '/manager/reports', label: '运营报告', icon: BarChart3 },
    { path: '/notifications', label: '消息中心', icon: Bell },
  ],
  analyst: [
    { path: '/analyst/dashboard', label: '工作台', icon: Home },
    { path: '/analyst/cases', label: '可疑案件', icon: Search },
    { path: '/notifications', label: '消息中心', icon: Bell },
  ],
  finance: [
    { path: '/finance/dashboard', label: '工作台', icon: Home },
    { path: '/finance/pending', label: '待付款', icon: DollarSign },
    { path: '/finance/history', label: '付款历史', icon: FileText },
    { path: '/notifications', label: '消息中心', icon: Bell },
  ],
};

export default function Sidebar({ role }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const unreadCount = useNotificationStore((state) =>
    state.getUnreadCount(user?.id || '')
  );

  const menuItems = menuConfig[role];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-800">车险理赔系统</h1>
            <p className="text-xs text-gray-500">{getRoleLabel(role)}端</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const showBadge = item.label === '消息中心' && unreadCount > 0;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {showBadge && (
                <span className="ml-auto bg-danger-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4 px-4">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold">
              {user?.name.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-800 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.phone}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>退出登录</span>
        </button>
      </div>
    </div>
  );
}
