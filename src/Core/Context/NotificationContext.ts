import { createContext, useContext } from 'react';
import type {
  ChannelPreferences,
  NotificationChannelType,
  PhoneOtpSession,
  TopicPreferences,
} from '@/Core/Services/notification.service';

export interface AppNotificationItem {
  id: string;
  title: string;
  body: string;
  channel: NotificationChannelType;
  category: 'order' | 'offer' | 'system';
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  body: string;
  variant: 'success' | 'info' | 'warning' | 'error';
  channel?: NotificationChannelType;
}

export interface NotificationContextValue {
  notifications: AppNotificationItem[];
  unreadCount: number;
  toasts: ToastMessage[];
  permissionStatus: NotificationPermission | 'unsupported';
  fcmToken: string | null;
  isFirebaseLive: boolean;
  verifiedPhone: string | null;
  channels: ChannelPreferences;
  topics: TopicPreferences;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  enableWebPush: () => Promise<void>;
  updateChannels: (next: Partial<ChannelPreferences>) => void;
  updateTopics: (next: Partial<TopicPreferences>) => void;
  sendPhoneOtp: (phone: string, recaptchaContainerId: string) => Promise<PhoneOtpSession>;
  confirmPhoneOtp: (session: PhoneOtpSession, code: string) => Promise<boolean>;
  unlinkPhone: () => void;
  pushNotification: (
    item: Omit<AppNotificationItem, 'id' | 'createdAt' | 'read'>,
    toastVariant?: ToastMessage['variant'],
  ) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  simulateChannelNotification: (channel: 'web' | 'phone' | 'app') => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

export const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside <NotificationProvider>');
  }
  return ctx;
}
