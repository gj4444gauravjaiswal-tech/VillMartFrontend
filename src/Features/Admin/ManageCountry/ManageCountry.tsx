import { Globe } from 'lucide-react';
import { LocationManager, type LocationConfig } from '@/Features/Common/LocationManager';

const CONFIG: LocationConfig = { entity: 'Country', plural: 'Countries', nameKey: 'con_Name', listAction: 'Get-All-Country' };

export function ManageCountry() {
  return <LocationManager config={CONFIG} icon={<Globe className="w-5 h-5" />} />;
}

export default ManageCountry;
