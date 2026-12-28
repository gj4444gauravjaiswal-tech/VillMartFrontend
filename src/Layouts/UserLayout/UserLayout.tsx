import { Bell, CreditCard, LayoutDashboard, Package, Settings, User } from 'lucide-react';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { NotificationCenter } from '@/Shared/Components/NotificationCenter';
import { PanelShell } from '../PanelShell';

const icon = 'w-5 h-5';
const NAV = [
  { to: '/user/dashboard', label: 'Dashboard', short: 'Home', icon: <LayoutDashboard className={icon} /> },
  { to: '/user/orders', label: 'Orders & Tracking', short: 'Orders', icon: <Package className={icon} /> },
  { to: '/user/payments', label: 'Payment History', short: 'Payments', icon: <CreditCard className={icon} /> },
  { to: '/user/profile', label: 'Profile & Addresses', short: 'Profile', icon: <User className={icon} /> },
  { to: '/user/settings', label: 'Alerts & Password', icon: <Settings className={icon} /> },
];

export const UsersLayout: React.FC = () => {
  const { unreadCount, setDrawerOpen } = useNotifications();

  return (
    <>
      <PanelShell
        className="eco-user-layout"
        consoleName="My Account"
        navTitle="Customer Menu"
        groups={NAV}
        mobile={NAV.slice(0, 4)}
        fallbackName="Customer"
        headerExtra={
          <button type="button" className="eco-shell__icon-btn" aria-label="Open notifications" onClick={() => setDrawerOpen(true)}>
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-lime-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        }
      />
      <NotificationCenter />
    </>
  );
};

export default UsersLayout;
