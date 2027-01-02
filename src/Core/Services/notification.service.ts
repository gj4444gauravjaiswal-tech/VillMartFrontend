import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { getToken, onMessage, type MessagePayload } from 'firebase/messaging';
import {
  buildFirebaseSwUrl,
  firebaseVapidKey,
  getFirebaseAuthSafe,
  getFirebaseMessagingSafe,
  isFirebaseConfigured,
} from '@/Core/Firebase/firebase.config';
import { http } from '@/Core/Http/http.client';

export type NotificationChannelType = 'web' | 'phone' | 'app' | 'in_app';

export interface ChannelPreferences {
  webPush: boolean;
  appPush: boolean;
  phoneSms: boolean;
  whatsapp: boolean;
}

export interface TopicPreferences {
  orders: boolean;
  flashDeals: boolean;
  priceDrops: boolean;
  restockAlerts: boolean;
}

export interface DeviceRegistrationPayload {
  fcmToken: string | null;
  phoneNumber: string | null;
  platform: 'web' | 'pwa_app' | 'android' | 'ios';
  channels: ChannelPreferences;
  topics: TopicPreferences;
  updatedAt: string;
}

export interface PushRegistrationResult {
  token: string | null;
  permission: NotificationPermission | 'unsupported';
  mode: 'firebase' | 'browser_fallback' | 'denied';
  message: string;
}

export interface NotificationGatewayStatus {
  email: { configured: boolean };
  pushFirebase: { configured: boolean; mode: string };
  sms: { configured: boolean; provider: string; note: string };
}

export interface PhoneOtpSession {
  mode: 'firebase';
  phoneNumber: string;
  confirmationResult: ConfirmationResult;
}

let activeRecaptcha: RecaptchaVerifier | null = null;

function detectPlatform(): DeviceRegistrationPayload['platform'] {
  if (typeof window === 'undefined') return 'web';
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (isStandalone) return 'pwa_app';
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  return 'web';
}

export const notificationService = {
  async getGatewayStatus(): Promise<NotificationGatewayStatus> {
    const { data } = await http.get<{ data: NotificationGatewayStatus }>(
      '/api/Notifications/Gateway-Status',
    );
    return data.data;
  },

  getBrowserPermission(): NotificationPermission | 'unsupported' {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  },

  async registerWebAndAppPush(): Promise<PushRegistrationResult> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return {
        token: null,
        permission: 'unsupported',
        mode: 'denied',
        message: 'Browser notifications are not supported on this device.',
      };
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        token: null,
        permission,
        mode: 'denied',
        message:
          permission === 'denied'
            ? 'Notifications are blocked in browser settings. Allow notifications to receive live 10-min delivery updates.'
            : 'Notification permission dismissed.',
      };
    }

    // Register Service Worker for Web + PWA App background push
    let swRegistration: ServiceWorkerRegistration | undefined;
    if ('serviceWorker' in navigator) {
      try {
        swRegistration = await navigator.serviceWorker.register(buildFirebaseSwUrl(), {
          scope: '/',
        });
      } catch {
        // Continue gracefully even if SW registration fails in non-HTTPS local preview
      }
    }

    // Try real Firebase Cloud Messaging if configured
    if (isFirebaseConfigured() && firebaseVapidKey) {
      try {
        const messaging = await getFirebaseMessagingSafe();
        if (messaging) {
          const token = await getToken(messaging, {
            vapidKey: firebaseVapidKey,
            serviceWorkerRegistration: swRegistration,
          });
          if (token) {
            return {
              token,
              permission,
              mode: 'firebase',
              message: 'Firebase Cloud Messaging (Web & PWA App) connected!',
            };
          }
        }
      } catch (err) {
        console.warn('[FCM] Falling back to browser notification channel:', err);
      }
    }

    return {
      token: null,
      permission,
      mode: 'browser_fallback',
      message: isFirebaseConfigured()
        ? 'Firebase could not issue a push token. Check the VAPID key and Firebase messaging setup.'
        : 'Email alerts remain available. Configure VITE_FIREBASE_* keys to enable Firebase push.',
    };
  },

  async subscribeForegroundMessages(
    onPayload: (payload: MessagePayload) => void,
  ): Promise<() => void> {
    const messaging = await getFirebaseMessagingSafe();
    if (!messaging) return () => {};
    return onMessage(messaging, onPayload);
  },

  async sendPhoneVerificationOtp(
    rawPhone: string,
    recaptchaContainerId: string,
  ): Promise<PhoneOtpSession> {
    const normalized = rawPhone.replace(/[\s()-]/g, '');
    const formattedPhone = normalized.startsWith('+') ? normalized : `+91${normalized}`;

    const auth = getFirebaseAuthSafe();
    if (auth && isFirebaseConfigured()) {
      try {
        if (activeRecaptcha) {
          activeRecaptcha.clear();
          activeRecaptcha = null;
        }
        activeRecaptcha = new RecaptchaVerifier(auth, recaptchaContainerId, {
          size: 'invisible',
        });
        const confirmationResult = await signInWithPhoneNumber(
          auth,
          formattedPhone,
          activeRecaptcha,
        );
        return {
          mode: 'firebase',
          phoneNumber: formattedPhone,
          confirmationResult,
        };
      } catch (err) {
        console.error('[Firebase Phone Auth] OTP request failed:', err);
        throw new Error(
          'Firebase could not send the phone verification code. Verify the Phone sign-in provider, authorized domain, API key, and Identity Toolkit API configuration.',
          { cause: err },
        );
      }
    }

    throw new Error('Firebase Phone Auth is not configured. Phone verification is unavailable.');
  },

  async verifyPhoneOtp(session: PhoneOtpSession, code: string): Promise<boolean> {
    await session.confirmationResult.confirm(code);
    return true;
  },

  async syncDeviceChannels(
    fcmToken: string | null,
    phoneNumber: string | null,
    channels: ChannelPreferences,
    topics: TopicPreferences,
  ): Promise<DeviceRegistrationPayload> {
    const payload: DeviceRegistrationPayload = {
      fcmToken,
      phoneNumber,
      platform: detectPlatform(),
      channels,
      topics,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem('ecolife_notification_device_v1', JSON.stringify(payload));

    // Sync with backend if API is running; ignore network failure silently in offline/demo mode
    try {
      await http.post('/api/Notifications/register-device', payload, { timeout: 4000 });
    } catch {
      // Backend endpoint optional while developing frontend
    }

    return payload;
  },

  async fetchUserNotifications(): Promise<
    Array<{
      id: number;
      title: string;
      message: string;
      dataJson?: string | null;
      isRead: boolean;
      createdAt: string;
    }>
  > {
    type ServerNotification = {
      id: number;
      title: string;
      message: string;
      dataJson?: string | null;
      isRead: boolean;
      createdAt: string;
    };
    try {
      const { data } = await http.get<{
        data?: ServerNotification[] | { data?: ServerNotification[]; items?: ServerNotification[] };
      }>('/api/Notifications/Get-Notification', { timeout: 5000 });
      const payload = data?.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? payload?.items ?? [];
    } catch {
      return [];
    }
  },

  async markServerNotificationRead(id: number): Promise<void> {
    try {
      // Backend NotificationsController.MarkRead binds [FromQuery] long? id
      await http.post('/api/Notifications/Mark-Read', null, { params: { id } });
    } catch {
      // Ignore in offline mode
    }
  },

  showNativeBrowserNotification(title: string, body: string, link = '/orders'): void {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return;
    }
    try {
      const n = new Notification(title, {
        body,
        icon: '/favicon.svg',
        badge: '/favicon.svg',
      });
      n.onclick = () => {
        window.focus();
        if (link) {
          window.location.assign(link);
        }
        n.close();
      };
    } catch {
      // Some mobile browsers require ServiceWorkerRegistration.showNotification
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => reg.showNotification(title, { body, icon: '/favicon.svg', data: { link } }))
          .catch(() => {});
      }
    }
  },
};
