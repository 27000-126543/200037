import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { getRoleLabel } from '@/utils/helpers';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { user } = useAuthStore();
  const unreadCount = useNotificationStore((state) =>
    state.getUnreadCount(user?.id || '')
  );

  const getNotificationRoute = () => {
    if (!user) return '/login';
    const routes: Record<string, string> = {
      policyholder: '/policyholder/notifications',
      adjuster: '/adjuster/notifications',
      manager: '/manager/notifications',
      analyst: '/analyst/notifications',
      finance: '/finance/notifications',
    };
    return routes[user.role] || '/login';
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      
      <div className="flex items-center gap-4">
        <Link
          to={getNotificationRoute()}
          className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-medium text-sm">
              {user?.name.charAt(0)}
            </span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-500">{getRoleLabel(user?.role || 'policyholder')}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
