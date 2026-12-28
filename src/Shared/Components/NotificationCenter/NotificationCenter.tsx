import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellRing,
  CheckCheck,
  Globe,
  Phone,
  Smartphone,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { Drawer } from '@/Shared/Components/Drawer';
import { Button } from '@/Shared/Components/Button';
import { Badge } from '@/Shared/Components/Badge';
import './NotificationCenter.scss';

const CHANNEL_ICON = {
  web: <Globe className="w-3.5 h-3.5 text-sky-600" />,
  phone: <Phone className="w-3.5 h-3.5 text-emerald-600" />,
  app: <Smartphone className="w-3.5 h-3.5 text-lime-600" />,
  in_app: <Bell className="w-3.5 h-3.5 text-amber-600" />,
};

export const NotificationCenter: React.FC = () => {
  const {
    notifications,
    unreadCount,
    permissionStatus,
    fcmToken,
    isFirebaseLive,
    verifiedPhone,
    channels,
    isDrawerOpen,
    setDrawerOpen,
    enableWebPush,
    simulateChannelNotification,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  } = useNotifications();

  return (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={() => setDrawerOpen(false)}
      title="Notifications & FCM"
      subtitle={`${unreadCount} unread • ${isFirebaseLive ? 'Firebase Live' : 'Local Preview Mode'}`}
      footer={
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <Button
              size="xs"
              variant="outline"
              onClick={() => simulateChannelNotification('web')}
            >
              Test Web
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => simulateChannelNotification('phone')}
            >
              Test Phone
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => simulateChannelNotification('app')}
            >
              Test App
            </Button>
          </div>
          <Link
            to="/user/settings"
            onClick={() => setDrawerOpen(false)}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold text-lime-700 hover:text-lime-800 py-1.5"
          >
            <span>Configure Firebase Web, Phone & App Alerts</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Status Summary Card */}
        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">Active Channels</span>
            <Badge variant={isFirebaseLive ? 'emerald' : 'amber'}>
              {isFirebaseLive ? 'FCM Connected' : 'Demo Mode'}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="bg-white rounded-xl p-2 border border-slate-100">
              <div className="flex items-center gap-1 font-bold text-slate-800">
                <Globe className="w-3 h-3 text-sky-600" /> Web
              </div>
              <p className="text-slate-500 mt-0.5">
                {channels.webPush && permissionStatus === 'granted' ? 'Active' : 'Off'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-2 border border-slate-100">
              <div className="flex items-center gap-1 font-bold text-slate-800">
                <Phone className="w-3 h-3 text-emerald-600" /> Phone
              </div>
              <p className="text-slate-500 mt-0.5 truncate">
                {verifiedPhone ? 'Verified' : 'Unlinked'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-2 border border-slate-100">
              <div className="flex items-center gap-1 font-bold text-slate-800">
                <Smartphone className="w-3 h-3 text-lime-600" /> App
              </div>
              <p className="text-slate-500 mt-0.5">
                {channels.appPush ? 'Ready' : 'Paused'}
              </p>
            </div>
          </div>

          {(!channels.webPush || permissionStatus !== 'granted') && (
            <Button
              size="sm"
              fullWidth
              leftIcon={<BellRing className="w-4 h-4" />}
              onClick={() => void enableWebPush()}
            >
              Enable Web & App Push Notifications
            </Button>
          )}

          {fcmToken && (
            <p className="text-[10px] font-mono text-slate-400 truncate">
              Token: {fcmToken}
            </p>
          )}
        </div>

        {/* Actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1 font-bold text-lime-700 hover:underline cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
            <button
              type="button"
              onClick={clearNotifications}
              className="inline-flex items-center gap-1 font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        )}

        {/* Inbox List */}
        {notifications.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No notifications yet. Place an order or click a Test button below!
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => markAsRead(item.id)}
                className={`rounded-2xl border p-3.5 transition cursor-pointer ${
                  item.read
                    ? 'bg-white border-slate-100'
                    : 'bg-lime-50/50 border-lime-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {CHANNEL_ICON[item.channel]}
                    <span className="text-xs font-extrabold text-slate-900">
                      {item.title}
                    </span>
                  </div>
                  {!item.read && (
                    <span className="w-2 h-2 rounded-full bg-lime-600 shrink-0 mt-1" />
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.body}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-slate-400">
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {item.link && (
                    <Link
                      to={item.link}
                      onClick={() => setDrawerOpen(false)}
                      className="text-[11px] font-bold text-lime-700 hover:underline"
                    >
                      Open →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
};
