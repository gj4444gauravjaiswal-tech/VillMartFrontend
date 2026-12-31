import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { isFirebaseConfigured } from '@/Core/Firebase/firebase.config';
import {
  notificationService,
  type ChannelPreferences,
  type PhoneOtpSession,
  type TopicPreferences,
} from '@/Core/Services/notification.service';
import { tokenService } from '@/Core/Services/token.service';
import { AUTH_LOGOUT_EVENT } from '@/Core/Services/auth-events';
import {
  NotificationContext,
  type AppNotificationItem,
  type NotificationContextValue,
  type ToastMessage,
} from './NotificationContext';

const STORAGE_KEYS = {
  inbox: 'ecolife_notifications_inbox_v1',
  channels: 'ecolife_notification_channels_v1',
  topics: 'ecolife_notification_topics_v1',
  token: 'ecolife_fcm_token_v1',
  phone: 'ecolife_verified_phone_v1',
};

const INITIAL_NOTIFICATIONS: AppNotificationItem[] = [];

const DEFAULT_CHANNELS: ChannelPreferences = {
  webPush: false,
  appPush: true,
  phoneSms: false,
  whatsapp: false,
};

const DEFAULT_TOPICS: TopicPreferences = {
  orders: true,
  flashDeals: true,
  priceDrops: true,
  restockAlerts: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<AppNotificationItem[]>(() =>
    readStorage(STORAGE_KEYS.inbox, INITIAL_NOTIFICATIONS),
  );
  const [channels, setChannels] = useState<ChannelPreferences>(() =>
    readStorage(STORAGE_KEYS.channels, DEFAULT_CHANNELS),
  );
  const [topics, setTopics] = useState<TopicPreferences>(() =>
    readStorage(STORAGE_KEYS.topics, DEFAULT_TOPICS),
  );
  const [fcmToken, setFcmToken] = useState<string | null>(() =>
    readStorage(STORAGE_KEYS.token, null),
  );
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(() =>
    readStorage(STORAGE_KEYS.phone, null),
  );
  const [permissionStatus, setPermissionStatus] = useState<
    NotificationPermission | 'unsupported'
  >(() => notificationService.getBrowserPermission());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const isFirebaseLive = isFirebaseConfigured();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.inbox, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.channels, JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.topics, JSON.stringify(topics));
  }, [topics]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.token, JSON.stringify(fcmToken));
  }, [fcmToken]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.phone, JSON.stringify(verifiedPhone));
  }, [verifiedPhone]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast],
  );

  const pushNotification = useCallback(
    (
      item: Omit<AppNotificationItem, 'id' | 'createdAt' | 'read'>,
      toastVariant: ToastMessage['variant'] = 'info',
    ) => {
      const created: AppNotificationItem = {
        ...item,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [created, ...prev].slice(0, 30));
      showToast({
        title: item.title,
        body: item.body,
        variant: toastVariant,
        channel: item.channel,
      });

      if (
        (item.channel === 'web' || item.channel === 'app') &&
        channels.webPush &&
        notificationService.getBrowserPermission() === 'granted'
      ) {
        notificationService.showNativeBrowserNotification(
          item.title,
          item.body,
          item.link || '/orders',
        );
      }
    },
    [channels.webPush, showToast],
  );

  // Subscribe to foreground FCM messages when Firebase Messaging is configured
  useEffect(() => {
    let unsubscribe: () => void = () => {};
    notificationService
      .subscribeForegroundMessages((payload) => {
        const title = payload.notification?.title || payload.data?.title || 'VillageMart Alert';
        const body =
          payload.notification?.body ||
          payload.data?.body ||
          'New update from VillageMart Express';
        pushNotification(
          {
            title,
            body,
            channel: 'web',
            category: 'order',
            link: payload.data?.link || '/orders',
          },
          'success',
        );
      })
      .then((unsub) => {
        unsubscribe = unsub;
      })
      .catch(() => {});

    return () => unsubscribe();
  }, [pushNotification]);

  // Clear user-scoped notifications on logout so the next user never sees them
  useEffect(() => {
    const onLogout = () => {
      setNotifications([]);
      setVerifiedPhone(null);
      localStorage.removeItem(STORAGE_KEYS.inbox);
      localStorage.removeItem(STORAGE_KEYS.phone);
    };
    window.addEventListener(AUTH_LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onLogout);
  }, []);

  // Sync notifications saved in SQL Server when authenticated
  useEffect(() => {
    const syncFromServer = async () => {
      if (!tokenService.getAccessToken()) return;
      const serverItems = await notificationService.fetchUserNotifications();
      if (!serverItems.length) return;
      setNotifications((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const mapped: AppNotificationItem[] = serverItems
          .map((item) => ({
            id: `srv-${item.id}`,
            title: item.title,
            body: item.message,
            channel: 'app' as const,
            category: item.title.toLowerCase().includes('offer') || item.title.toLowerCase().includes('coupon')
              ? ('offer' as const)
              : item.title.toLowerCase().includes('order')
                ? ('order' as const)
                : ('system' as const),
            createdAt: item.createdAt,
            read: item.isRead,
            link: item.title.toLowerCase().includes('order') ? '/orders' : '/shop',
          }))
          .filter((x) => !existingIds.has(x.id));
        if (!mapped.length) return prev;
        return [...mapped, ...prev].slice(0, 40);
      });
    };

    void syncFromServer();
    const timer = window.setInterval(() => {
      void syncFromServer();
    }, 45000);
    return () => window.clearInterval(timer);
  }, []);

  const enableWebPush = useCallback(async () => {
    const res = await notificationService.registerWebAndAppPush();
    setPermissionStatus(res.permission);

    if (res.token) {
      setFcmToken(res.token);
      const nextChannels: ChannelPreferences = {
        ...channels,
        webPush: true,
        appPush: true,
      };
      setChannels(nextChannels);
      await notificationService.syncDeviceChannels(
        res.token,
        verifiedPhone,
        nextChannels,
        topics,
      );
      pushNotification(
        {
          title: 'Web & App Push Enabled',
          body: res.message,
          channel: 'web',
          category: 'system',
          link: '/user/settings',
        },
        'success',
      );
    } else {
      showToast({
        title: 'Push Permission Required',
        body: res.message,
        variant: 'warning',
      });
    }
  }, [channels, pushNotification, showToast, topics, verifiedPhone]);

  const updateChannels = useCallback(
    (next: Partial<ChannelPreferences>) => {
      setChannels((prev) => {
        const updated = { ...prev, ...next };
        void notificationService.syncDeviceChannels(
          fcmToken,
          verifiedPhone,
          updated,
          topics,
        );
        return updated;
      });
    },
    [fcmToken, topics, verifiedPhone],
  );

  const updateTopics = useCallback(
    (next: Partial<TopicPreferences>) => {
      setTopics((prev) => {
        const updated = { ...prev, ...next };
        void notificationService.syncDeviceChannels(
          fcmToken,
          verifiedPhone,
          channels,
          updated,
        );
        return updated;
      });
    },
    [channels, fcmToken, verifiedPhone],
  );

  const sendPhoneOtp = useCallback(
    async (phone: string, recaptchaContainerId: string) => {
      const session = await notificationService.sendPhoneVerificationOtp(
        phone,
        recaptchaContainerId,
      );
      showToast({
        title: session.mode === 'firebase' ? 'OTP Sent via Firebase' : 'Demo OTP Sent',
        body:
          session.mode === 'firebase'
            ? `Verification code sent to ${session.phoneNumber}`
            : `Use demo OTP 123456 for ${session.phoneNumber} (configure Firebase keys for live SMS).`,
        variant: 'info',
        channel: 'phone',
      });
      return session;
    },
    [showToast],
  );

  const confirmPhoneOtp = useCallback(
    async (session: PhoneOtpSession, code: string) => {
      const ok = await notificationService.verifyPhoneOtp(session, code);
      if (!ok) {
        showToast({
          title: 'Invalid OTP',
          body: 'The verification code did not match. Please try again.',
          variant: 'error',
        });
        return false;
      }

      setVerifiedPhone(session.phoneNumber);
      const nextChannels = { ...channels, phoneSms: true, whatsapp: true };
      setChannels(nextChannels);
      await notificationService.syncDeviceChannels(
        fcmToken,
        session.phoneNumber,
        nextChannels,
        topics,
      );
      pushNotification(
        {
          title: 'Phone Number Verified',
          body: `${session.phoneNumber} is verified. SMS and WhatsApp order delivery still requires a messaging provider configured on the API server.`,
          channel: 'in_app',
          category: 'system',
          link: '/user/settings',
        },
        'success',
      );
      return true;
    },
    [channels, fcmToken, pushNotification, showToast, topics],
  );

  const unlinkPhone = useCallback(() => {
    setVerifiedPhone(null);
    updateChannels({ phoneSms: false, whatsapp: false });
    showToast({
      title: 'Phone Unlinked',
      body: 'SMS & WhatsApp order alerts have been turned off.',
      variant: 'info',
    });
  }, [showToast, updateChannels]);

  const simulateChannelNotification = useCallback(
    (channel: 'web' | 'phone' | 'app') => {
      const templates = {
        web: {
          title: '🌐 Web Push: Rider Arriving in 3 Mins!',
          body: 'Arjun Verma is 400m away with your fresh organic basket.',
          link: '/orders',
        },
        phone: {
          title: `Phone Alert Preview (not sent)`,
          body: `In-app preview for ${verifiedPhone || 'your phone number'}. Live SMS/WhatsApp delivery requires a messaging provider configured on the API server.`,
          link: '/orders',
        },
        app: {
          title: '📲 Mobile App (FCM): Flash Deal Live!',
          body: 'Flat 20% OFF on Fresh Berries & Cold-Pressed Juices for the next 20 mins.',
          link: '/shop',
        },
      };

      const tpl = templates[channel];
      pushNotification(
        {
          title: tpl.title,
          body: tpl.body,
          channel,
          category: channel === 'app' ? 'offer' : 'order',
          link: tpl.link,
        },
        'success',
      );
    },
    [pushNotification, verifiedPhone],
  );

  const markAsRead = useCallback((id: string) => {
    if (id.startsWith('srv-')) {
      const numericId = Number(id.slice(4));
      if (!Number.isNaN(numericId) && numericId > 0) {
        void notificationService.markServerNotificationRead(numericId);
      }
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,
      unreadCount,
      toasts,
      permissionStatus,
      fcmToken,
      isFirebaseLive,
      verifiedPhone,
      channels,
      topics,
      isDrawerOpen,
      setDrawerOpen,
      enableWebPush,
      updateChannels,
      updateTopics,
      sendPhoneOtp,
      confirmPhoneOtp,
      unlinkPhone,
      pushNotification,
      showToast,
      dismissToast,
      simulateChannelNotification,
      markAsRead,
      markAllAsRead,
      clearNotifications,
    }),
    [
      channels,
      clearNotifications,
      confirmPhoneOtp,
      dismissToast,
      enableWebPush,
      fcmToken,
      isDrawerOpen,
      isFirebaseLive,
      markAllAsRead,
      markAsRead,
      notifications,
      permissionStatus,
      pushNotification,
      sendPhoneOtp,
      showToast,
      simulateChannelNotification,
      toasts,
      topics,
      unlinkPhone,
      unreadCount,
      updateChannels,
      updateTopics,
      verifiedPhone,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
};
