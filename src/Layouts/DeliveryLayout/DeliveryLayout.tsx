import { PackageCheck, Truck } from 'lucide-react';
import { PanelShell } from '../PanelShell';

const icon = 'w-5 h-5';
const NAV = [
  { to: '/delivery/dashboard', label: 'Delivery Queue', short: 'Queue', icon: <Truck className={icon} /> },
  { to: '/user/profile', label: 'My Profile', short: 'Profile', icon: <PackageCheck className={icon} /> },
];

export function DeliveryLayout() {
  return (
    <PanelShell
      className="eco-delivery-layout"
      consoleName="Delivery Partner"
      navTitle="Dispatch & Drop"
      groups={NAV}
      mobile={NAV}
      fallbackName="Delivery Partner"
      badge="Rider"
    />
  );
}

export default DeliveryLayout;
