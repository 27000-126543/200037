import { useState, useEffect } from 'react';
import { CheckCheck, Trash2, Bell, FileText, AlertTriangle, DollarSign, PenLine, FileBarChart } from 'lucide-react';
import type { UserRole, NotificationType } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatDateTime, getNotificationTypeIcon } from '@/utils/helpers';
import AppLayout from '@/components/Layout/AppLayout';

interface NotificationsProps {
  role?: UserRole;
  title?: string;
}

const typeIcons: Record<NotificationType, React.ElementType> = {
  case_update: FileText,
  material_request: FileText,
  risk_alert: AlertTriangle,
  signature: PenLine,
  payment: DollarSign,
  system: Bell,
  report: FileBarChart,
};

const typeLabels: Record<NotificationType, string> = {
  case_update: '案件更新',
  material_request: '补件通知',
  risk_alert: '风险预警',
  signature: '签署通知',
  payment: '赔付通知',
  system: '系统通知',
  report: '报告通知',
};

export default function Notifications({ role, title }: NotificationsProps) {
  const { user } = useAuthStore();
  const { notifications, getNotifications, markAsRead, markAllAsRead, fetchNotifications } = useNotificationStore();
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');

  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
    }
  }, [fetchNotifications, user?.id]);

  const userNotifications = getNotifications(user?.id || '');

  const filteredNotifications = userNotifications.filter((n) =>
    filter === 'all' ? true : n.type === filter
  );

  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    if (user?.id) {
      await markAllAsRead(user.id);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
  };

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <p className="text-sm text-gray-500">
            共 {userNotifications.length} 条消息，{unreadCount} 条未读
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary flex items-center gap-2"
          >
            <CheckCheck className="w-4 h-4" />
            全部已读
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            filter === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {(['case_update', 'material_request', 'risk_alert', 'payment', 'report'] as NotificationType[]).map(
          (type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === type
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {typeLabels[type]}
            </button>
          )
        )}
      </div>

      <div className="card">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>暂无消息</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredNotifications.map((notification) => {
              const TypeIcon = typeIcons[notification.type];
              return (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notification.read ? 'bg-primary-50/50' : ''
                  }`}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  <div className="flex gap-4">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        notification.type === 'risk_alert'
                          ? 'bg-danger-100 text-danger-600'
                          : notification.type === 'payment'
                          ? 'bg-success-100 text-success-600'
                          : 'bg-primary-100 text-primary-600'
                      }`}
                    >
                      <TypeIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            {!notification.read && (
                              <span className="w-2 h-2 bg-primary-600 rounded-full" />
                            )}
                            <h4 className="font-medium text-gray-800">{notification.title}</h4>
                          </div>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {notification.content}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-gray-400">{formatDateTime(notification.createdAt)}</p>
                          <span className="text-xs text-gray-400">{typeLabels[notification.type]}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  if (role && title) {
    return <AppLayout role={role} title={title}>{content}</AppLayout>;
  }

  if (user?.role) {
    return <AppLayout role={user.role} title="消息中心">{content}</AppLayout>;
  }

  return content;
}
