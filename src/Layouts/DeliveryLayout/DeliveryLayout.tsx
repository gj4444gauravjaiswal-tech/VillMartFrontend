import {
  ClipboardList,
  HeadphonesIcon,
  History,
  IndianRupee,
  LayoutDashboard,
  MapPin,
  Settings,
} from 'lucide-react';
import { PanelShell } from '../PanelShell';

const icon = 'w-5 h-5';
const NAV = [
  { to: '/delivery/dashboard', label: 'Dashboard', short: 'Home', icon: <LayoutDashboard className={icon} /> },
  { to: '/delivery/portal', label: 'My Assignments', short: 'Orders', icon: <ClipboardList className={icon} /> },
  { to: '/delivery/location', label: 'Live Location', short: 'GPS', icon: <MapPin className={icon} /> },
  { to: '/delivery/earnings', label: 'Earnings & Wallet', short: 'Earn', icon: <IndianRupee className={icon} /> },
  { to: '/delivery/history', label: 'Delivery History', icon: <History className={icon} /> },
  { to: '/delivery/support', label: 'Help & Support', icon: <HeadphonesIcon className={icon} /> },
  { to: '/delivery/settings', label: 'Settings', short: 'Settings', icon: <Settings className={icon} /> },
];

export function DeliveryLayout() {
  return (
    <PanelShell
      className="eco-delivery-layout"
      consoleName="Delivery Partner"
      navTitle="Dispatch & Drop"
      groups={NAV}
      mobile={[NAV[0], NAV[1], NAV[3], NAV[6]]}
      fallbackName="Delivery Partner"
      badge="Rider"
    />
  );
}

export default DeliveryLayout;
